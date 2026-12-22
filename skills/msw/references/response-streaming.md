---
title: Mock Streams with ReadableStream and sse()
impact: HIGH
impactDescription: exercises the code that renders partial data, which a complete response skips
tags: response, streaming, ReadableStream, sse, EventSource, chat
---

## Mock Streams with ReadableStream and sse()

For code that reads a `fetch` body in chunks, such as an AI chat, respond with a `ReadableStream`. For code that uses `EventSource`, use the `sse()` handler. It formats the events and types them.

**Incorrect (one complete chunk never shows the partial state):**

```typescript
http.post('/api/chat', () => {
  return HttpResponse.text('Hello world!')
})
```

**Correct (chunks for a fetch reader):**

```typescript
import { http, HttpResponse } from 'msw/http'
import { delay } from 'msw/utils/delay'

http.post('/api/chat', () => {
  const stream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder()
      for (const chunk of ['Hello', ' ', 'world', '!']) {
        controller.enqueue(encoder.encode(chunk))
        await delay(50)
      }
      controller.close()
    },
  })

  return new HttpResponse(stream, {
    headers: { 'Content-Type': 'text/plain' },
  })
})
```

For newline-delimited JSON, enqueue `JSON.stringify(item) + '\n'` and set `Content-Type: application/x-ndjson`.

**Correct (events for an EventSource, browser only):**

```typescript
// mocks/browser-handlers.ts
import { sse } from 'msw/sse'

export const browserHandlers = [
  sse<{ message: { text: string }; done: { total: number } }>(
    '/api/events',
    ({ client, finalize }) => {
      let id = 0
      const interval = setInterval(() => {
        client.send({ id: String(++id), data: { text: 'tick' } })
      }, 250)
      finalize(() => clearInterval(interval))
    },
  ),
]
```

- `sse()` throws when `EventSource` does not exist, so it fails in Node.js and jsdom. Do not add it to a `handlers` list that `setupServer` also imports.
- `sse()` matches only requests with `Accept: text/event-stream`, which `EventSource` sends. For a `fetch`-based SSE client, use the `ReadableStream` form with `Content-Type: text/event-stream` and `data: …\n\n` chunks.
- Send a named event with `client.send({ event: 'done', data: { total: 3 } })`, and end the stream with `client.close()`.

Reference: [Streaming](https://mswjs.io/docs/http/mocking-responses/streaming), [sse API](https://mswjs.io/api/sse)
