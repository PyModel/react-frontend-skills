---
title: Find the Failing Step Before Changing a Handler
impact: LOW
impactDescription: tells a setup problem from a matching problem and from a response problem
tags: debug, verification, setup, troubleshooting, runbook
---

## Find the Failing Step Before Changing a Handler

A mocked request passes three steps: MSW intercepts it, a handler matches, the response arrives. Print all three, and fix the first one that is missing.

**Incorrect (a request that matches no handler goes to the real network without a message):**

```typescript
beforeAll(() => server.listen({ onUnhandledFrame: 'bypass' }))
```

**Correct (fail on unhandled requests, and trace the steps while you debug):**

```typescript
beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' })

  server.events.on('request:start', ({ request }) => {
    console.log('1. intercepted', request.method, request.url)
  })
  server.events.on('request:match', ({ handler }) => {
    console.log('2. matched', handler.info.header)
  })
  server.events.on('response:mocked', ({ response }) => {
    console.log('3. responded', response.status)
  })
})
```

| Last line printed | Look at |
|-------------------|---------|
| None | `server.listen()` did not run before the request, or another tool replaced `fetch` |
| 1 | No handler matched: compare the printed method and absolute URL with the handler. Or the resolver never settled |
| 2 | The resolver returned nothing, so the request goes to the real network |
| 3, status 500 without line 2 | The resolver threw: read the error that MSW prints |
| 3 | The app: response parsing, client cache, or an assertion that ran too early |

**In the browser:** the console prints "Mocking enabled" when the worker started. If it does not, open `/mockServiceWorker.js`. An HTML page or a 404 there means that the worker script is not served (see [setup-vite-plugin](setup-vite-plugin.md)).

Reference: [MSW debugging runbook](https://mswjs.io/docs/runbook)
