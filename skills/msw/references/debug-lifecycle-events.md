---
title: Observe Requests with Lifecycle Events
impact: LOW
impactDescription: shows every intercepted request and its outcome without changing a handler
tags: debug, lifecycle, events, logging, observability
---

## Observe Requests with Lifecycle Events

`server.events` and `worker.events` report each step of a request. Listeners cannot change the response. Remove the ones you add: `resetHandlers()` keeps them.

**Incorrect (each test adds one more listener, so every request is logged again):**

```typescript
beforeEach(() => {
  server.events.on('request:start', ({ request }) => {
    console.log(request.method, request.url)
  })
})
```

**Correct (register once, behind a flag):**

```typescript
// vitest.setup.ts, after server is imported
if (process.env.DEBUG_MSW) {
  server.events.on('request:match', ({ request, handler }) => {
    console.log('matched', request.method, request.url, 'by', handler.info.header)
  })
  server.events.on('request:unhandled', ({ request }) => {
    console.warn('unhandled', request.method, request.url)
  })
  server.events.on('response:mocked', async ({ request, response }) => {
    // Clone: every listener gets the same response, and a body can be read once
    console.log(response.status, request.url, await response.clone().text())
  })
}
```

**Remove listeners:**

```typescript
server.events.removeAllListeners('request:start') // one event
server.events.removeAllListeners() // all
```

| Event | When |
|-------|------|
| `request:start` | A request was intercepted |
| `request:match` | A handler matched and its resolver ended (`handler`) |
| `request:unhandled` | No handler was found |
| `request:end` | Handling ended |
| `response:mocked`, `response:bypass` | The client got a mocked or a real `response` |
| `unhandledException` | A resolver threw (`error`); there is no `request:match` then |
| `websocket:connection`, `websocket:error` | A WebSocket connection was intercepted or failed |

Events of one request share a `requestId`.

Reference: [MSW lifecycle events](https://mswjs.io/api/life-cycle-events)
