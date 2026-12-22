---
title: Return an HttpResponse from Every Resolver
impact: CRITICAL
impactDescription: a resolver that returns nothing sends the request to the real network, and no unhandled-request error reports it
tags: handler, response, HttpResponse, resolver
---

## Return an HttpResponse from Every Resolver

A resolver answers a request by returning a `Response`; `HttpResponse` is the `Response` subclass with `json()`, `text()`, `xml()` and `error()` helpers. A resolver that returns nothing (a missing `return`, a forgotten branch) tells MSW to try the next matching handler. If none answers, MSW performs the real request. The request counts as handled, so even `onUnhandledFrame: 'error'` stays silent.

**Incorrect (no return, so the request reaches the real network):**

```typescript
import { http, HttpResponse } from 'msw/http'

export const handlers = [
  http.get('/api/user', () => {
    // Builds a response but never returns it
    HttpResponse.json({ name: 'John' })
  }),
]
```

**Correct (return the response):**

```typescript
import { http, HttpResponse } from 'msw/http'
import { delay } from 'msw/utils/delay'

export const handlers = [
  http.get('/api/user', async () => {
    await delay(100)
    return HttpResponse.json({ name: 'John' }, { status: 200 })
  }),

  http.delete('/api/user/:id', () => {
    return new HttpResponse(null, { status: 204 })
  }),

  http.get('/api/error', () => {
    return HttpResponse.error()
  }),
]
```

Return `undefined` on purpose only to skip a handler conditionally and let a later one answer. You can also throw an `HttpResponse` to answer early from a helper. Status, headers and body variants are covered in [response-http-response-helpers](response-http-response-helpers.md) and [response-custom-headers](response-custom-headers.md).

Reference: [Handling requests](https://mswjs.io/docs/http/handling-requests)
