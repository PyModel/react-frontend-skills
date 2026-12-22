---
title: Log Requests with Events, Not a Catch-All Handler
impact: LOW
impactDescription: a catch-all handler that only logs turns off onUnhandledFrame, so missing mocks reach the real network
tags: debug, logging, request, body, development, onUnhandledFrame
---

## Log Requests with Events, Not a Catch-All Handler

A handler that returns nothing lets the next handler answer, but MSW counts the request as handled. With `http.all('*')` in front, `onUnhandledFrame: 'error'` never fires. Log from the `request:start` event instead. Read a clone, because a body can be read only once.

**Incorrect (a request without a mock now goes to the real network, without an error):**

```typescript
server.use(
  http.all('*', ({ request }) => {
    console.log(request.method, request.url)
  })
)
```

**Correct (the event does not take part in matching):**

```typescript
if (process.env.DEBUG_MSW) {
  server.events.on('request:start', async ({ request }) => {
    console.log(request.method, request.url, {
      headers: Object.fromEntries(request.headers),
      body: await request.clone().text(),
    })
  })
}
```

In the browser the worker already logs every handled request to the console, unless you start it with `quiet: true`.

See [debug-lifecycle-events](debug-lifecycle-events.md) for the other events.

Reference: [MSW lifecycle events](https://mswjs.io/api/life-cycle-events)
