---
title: Use a Predicate Function for Complex Matching
impact: MEDIUM
impactDescription: a request that fails the predicate still reaches the next handler, which a branch inside a resolver does not give you
tags: match, predicate, custom, conditional, body
---

## Use a Predicate Function for Complex Matching

Pass a function instead of a URL to match on headers, cookies or the body. It receives `{ request, cookies }` and returns a boolean, or `{ matches, params }` to fill `params`. The function replaces URL matching, so check the URL in it too.

**Incorrect (the first handler answers every POST, so the second is dead code):**

```typescript
export const handlers = [
  http.post('/api/action', () => HttpResponse.json({ created: true })),
  http.post('/api/action', () => new HttpResponse(null, { status: 204 })),
]
```

**Correct (match on the body, let other actions fall through):**

```typescript
import { http, HttpResponse } from 'msw/http'

export const handlers = [
  http.post(
    async ({ request }) => {
      if (new URL(request.url).pathname !== '/api/action') return false
      // Clone: the resolver must still be able to read the body
      const body = await request.clone().json()
      return body.action === 'create'
    },
    () => HttpResponse.json({ created: true }, { status: 201 }),
  ),
  http.post('/api/action', () => new HttpResponse(null, { status: 204 })),
]
```

**Correct (match on a header and provide params):**

```typescript
http.get(
  ({ request }) => {
    const tenant = request.headers.get('X-Tenant')
    return { matches: tenant !== null, params: { tenant: tenant ?? '' } }
  },
  ({ params }) => HttpResponse.json({ tenant: params.tenant }),
)
```

**When NOT to use this pattern:**
- One endpoint that answers differently per header or body: branch inside its resolver
- A path or path parameter: use a URL pattern (see [match-url-patterns](match-url-patterns.md))

Reference: [http API](https://mswjs.io/api/http)
