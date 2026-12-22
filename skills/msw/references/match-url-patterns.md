---
title: Use URL Path Parameters Correctly
impact: MEDIUM-HIGH
impactDescription: one handler covers every id, and the test sees the id it asked for
tags: match, url, params, path-parameters, dynamic
---

## Use URL Path Parameters Correctly

Use `:name` for a dynamic path segment and read it from `params`. Add `?` for an optional segment and `*` as a wildcard.

**Incorrect (a request for /api/user/456 is unhandled):**

```typescript
http.get('/api/user/123', () => {
  return HttpResponse.json({ name: 'John' })
})```

**Correct (parameterized URL):**

```typescript
import { http, HttpResponse } from 'msw/http'

export const handlers = [
  // Matches /api/user/123, /api/user/abc, etc.
  http.get('/api/user/:id', ({ params }) => {
    return HttpResponse.json({ id: params.id, name: 'John' })
  }),

  // Multiple parameters
  http.get('/api/org/:orgId/user/:userId', ({ params }) => {
    return HttpResponse.json({
      orgId: params.orgId,
      userId: params.userId,
    })
  }),

  // Optional parameter: matches /docs and /docs/intro
  http.get('/docs/:slug?', ({ params }) => {
    return HttpResponse.json({ slug: params.slug ?? 'index' })
  }),
]
```

**Wildcard patterns:**

```typescript
// Match any path starting with /api/
http.get('/api/*', () => {
  return HttpResponse.json({ fallback: true })
})

// Match any origin with specific path
http.get('*/api/user', () => {
  return HttpResponse.json({ name: 'John' })
})

// RegExp: groups become params[0], params[1], …
http.get(/\/files\/(.+)\.pdf$/, ({ params }) => {
  return HttpResponse.json({ name: params[0] })
})
```

**Type-safe parameters:**

```typescript
type UserParams = {
  userId: string
}

http.get<UserParams>('/api/user/:userId', ({ params }) => {
  // params.userId is typed as string
  return HttpResponse.json({ id: params.userId })
})
```

Path parameters are strings, and a repeated segment (`/files/:path+`) arrives as one string, `'a/b/c'`. Prefer a full path over a broad wildcard, which also matches endpoints you did not mean to mock.

Reference: [Path parameters](https://mswjs.io/docs/http/intercepting-requests/path-parameters)
