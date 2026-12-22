---
title: Mock WebSocket Connections with ws.link
impact: MEDIUM
impactDescription: tests realtime features (chat, live feeds) without a real server
tags: msw, websocket, ws, realtime, socket.io, forwarding
---

## Mock WebSocket Connections with ws.link

`ws.link(url)` from `'msw/ws'` intercepts WebSocket connections to a URL. Its `connection` event gives you the `client` (your app) and the `server` (the real one, not connected unless you ask for it).

**Incorrect (the fake never opens, never closes and never delivers a message):**

```typescript
class FakeWebSocket {
  send = vi.fn()
  close = vi.fn()
  addEventListener = vi.fn()
}
vi.stubGlobal('WebSocket', FakeWebSocket)
```

**Correct (use a WebSocket link handler):**

```typescript
import { ws } from 'msw/ws'

const chat = ws.link('wss://api.example.com/chat')

export const handlers = [
  chat.addEventListener('connection', ({ client }) => {
    // Greet the connected client immediately
    client.send(JSON.stringify({ type: 'welcome' }))

    // Acknowledge each message from the app
    client.addEventListener('message', (event) => {
      client.send(JSON.stringify({ type: 'ack', data: event.data }))
    })
  }),
]
```

**Correct (real server with one patched message):**

```typescript
import { ws } from 'msw/ws'

const chat = ws.link('wss://api.example.com/chat')

export const handlers = [
  chat.addEventListener('connection', ({ client, server }) => {
    // From here on, messages are forwarded in both directions
    server.connect()

    server.addEventListener('message', (event) => {
      if (event.data !== 'ping') return
      event.preventDefault() // stop the automatic forwarding of this message
      client.send('patched ping')
    })
  }),
]
```

**Notes:**

- After `server.connect()`, do not forward messages by hand. MSW already does, so `server.send(event.data)` in a `message` listener delivers each message twice.
- The listener also receives `params` (path parameters of the link URL) and `info` (protocols).
- Put WebSocket links in the same `handlers` array as `http` and `graphql` handlers. They work with `setupServer` and `setupWorker`.
- `onUnhandledFrame: 'error'` also fails an unhandled WebSocket connection.
- Socket.IO: no released binding supports MSW 3. `@mswjs/socket.io-binding` 0.2.0 needs `msw ^2.10.2` and does not install next to MSW 3. Run a real Socket.IO server in the test, or mock the module that wraps your client.

Reference: [ws API](https://mswjs.io/api/ws), [Mocking WebSocket](https://mswjs.io/docs/websocket/)
