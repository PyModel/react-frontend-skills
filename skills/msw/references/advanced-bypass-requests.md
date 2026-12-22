---
title: Use bypass() and passthrough() for Real Requests
impact: MEDIUM
impactDescription: reaches the real API from a handler without the handler intercepting its own request
tags: advanced, bypass, passthrough, real-api, proxy
---

## Use bypass() and passthrough() for Real Requests

MSW also intercepts requests made inside a handler. Return `passthrough()` to send the original request on unchanged. Wrap a request in `bypass()` to make your own real request, for example to change the real response.

**Incorrect (the handler intercepts its own request and never answers):**

```typescript
http.get('/api/user', async () => {
  return fetch('/api/user')
})
```

**Correct (bypass() to patch the real response):**

```typescript
import { http, HttpResponse } from 'msw/http'
import { bypass } from 'msw/utils/bypass'

export const handlers = [
  http.get('/api/user', async ({ request }) => {
    const realResponse = await fetch(bypass(request))
    // Keep a real 401 or 500: HttpResponse.json() would answer 200
    if (!realResponse.ok) return realResponse
    const realData = await realResponse.json()

    return HttpResponse.json({
      ...realData,
      mockField: 'added by MSW',
    })
  }),
]
```

**Correct (passthrough() to leave a request alone):**

```typescript
import { http, HttpResponse } from 'msw/http'
import { passthrough } from 'msw/utils/passthrough'

export const handlers = [
  http.all('https://cdn.example.com/*', () => passthrough()),

  // Mock one record, keep the rest real
  http.get('/api/product/:id', ({ params }) => {
    if (params.id !== 'sold-out') return passthrough()
    return HttpResponse.json({ id: params.id, stock: 0 })
  }),
]
```

`passthrough()` performs no second request and stops the handler lookup. `bypass(request)` creates a new request, so clone the original first if you read its body.

**When NOT to use this pattern:**
- Unit and integration tests: a real API makes them slow and dependent on its state

Reference: [bypass API](https://mswjs.io/api/bypass), [passthrough API](https://mswjs.io/api/passthrough)
