---
title: Destructure Resolver Arguments Correctly
impact: HIGH
impactDescription: the resolver takes one info object; a wrong property is undefined at runtime
tags: handler, resolver, params, cookies, request, destructuring
---

## Destructure Resolver Arguments Correctly

A resolver receives a single object with `request`, `requestId`, `params`, `cookies` and `finalize`. It is not an Express-style `(req, res)` pair, and there is no `query` property: search params live on the request URL.

**Incorrect (`query` does not exist, so reading it throws):**

```typescript
import { http, HttpResponse } from 'msw/http'

http.get('/api/search', ({ query }) => {
  return HttpResponse.json({ q: query.q })
})
```

**Correct (destructure the info object, read the rest from `request`):**

```typescript
import { http, HttpResponse } from 'msw/http'

export const handlers = [
  http.get('/api/search', ({ request }) => {
    const q = new URL(request.url).searchParams.get('q')
    return HttpResponse.json({ q })
  }),

  http.get<{ orgId: string; id: string }>('/api/org/:orgId/user/:id', ({ request, params, cookies }) => {
    return HttpResponse.json({
      orgId: params.orgId,
      id: params.id,
      theme: cookies.theme,
      language: request.headers.get('Accept-Language'),
    })
  }),
]
```

- `request.url` is always an absolute URL string.
- `cookies` holds the parsed request cookies. In Node.js it comes only from an explicit `Cookie` header (see [advanced-cookies-auth](advanced-cookies-auth.md)).
- `finalize(callback)` runs cleanup, such as `clearInterval`, after the resolver ends or its response stream closes.

Reference: [http API](https://mswjs.io/api/http)
