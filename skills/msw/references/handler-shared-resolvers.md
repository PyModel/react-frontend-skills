---
title: Extract Shared Response Logic into Resolvers
impact: MEDIUM
impactDescription: one place for a response shape or an auth check instead of a copy per handler
tags: handler, resolver, reuse, abstraction, dry
---

## Extract Shared Response Logic into Resolvers

Move logic that several handlers repeat into a function: a factory for response bodies, or a higher-order resolver for a check such as authentication.

**Incorrect (the auth check is copied, so handlers drift apart):**

```typescript
export const handlers = [
  http.get('/api/cart', ({ request }) => {
    if (!request.headers.get('Authorization')?.startsWith('Bearer ')) {
      return new HttpResponse(null, { status: 401 })
    }
    return HttpResponse.json({ items: [] })
  }),
  http.get('/api/orders', ({ request }) => {
    if (!request.headers.get('Authorization')) {
      return new HttpResponse(null, { status: 403 })
    }
    return HttpResponse.json([])
  }),
]
```

**Correct (a higher-order resolver that keeps the handler's types):**

```typescript
// mocks/withAuth.ts
import type { DefaultBodyType, PathParams } from 'msw'
import { HttpResponse, type HttpResponseResolver } from 'msw/http'

export function withAuth<
  Params extends PathParams<keyof Params>,
  RequestBody extends DefaultBodyType,
  ResponseBody extends DefaultBodyType,
>(
  resolver: HttpResponseResolver<Params, RequestBody, ResponseBody>,
): HttpResponseResolver<Params, RequestBody, ResponseBody> {
  return (info) => {
    if (!info.request.headers.get('Authorization')?.startsWith('Bearer ')) {
      // Throwing a Response answers the request with it
      throw new HttpResponse(null, { status: 401 })
    }
    return resolver(info)
  }
}

// mocks/handlers.ts
import { http } from 'msw/http'

export const handlers = [
  http.get('/api/cart', withAuth(() => HttpResponse.json({ items: [] }))),
  http.get('/api/orders', withAuth(() => HttpResponse.json([]))),
]
```

Pass `info` through unchanged. For response bodies, share the data factories of your unit tests between tests and handlers.

**When NOT to use this pattern:**
- A handler used by one test

Reference: [Higher-order resolver](https://mswjs.io/guides/recipes/higher-order-resolver)
