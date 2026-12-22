---
title: Access Query Parameters from Request URL
impact: MEDIUM-HIGH
impactDescription: MSW ignores a query string in the handler path, so the handler matches every query
tags: match, query, search-params, url, filtering
---

## Access Query Parameters from Request URL

Match the path only, and read query parameters from `new URL(request.url).searchParams`. MSW removes a query string from the handler path (with a warning), and `params` holds path parameters only.

**Incorrect (matches every page, and `params.page` is undefined):**

```typescript
http.get('/api/users?page=2', ({ params }) => {
  return HttpResponse.json({ page: params.page, users: [] })
})
```

**Correct (parse from request.url):**

```typescript
import { http, HttpResponse } from 'msw/http'

export const handlers = [
  http.get('/api/users', ({ request }) => {
    const url = new URL(request.url)
    const page = Number(url.searchParams.get('page') ?? 1)
    const limit = Number(url.searchParams.get('limit') ?? 10)

    return HttpResponse.json({
      data: mockUsers.slice((page - 1) * limit, page * limit),
      meta: { page, limit, total: mockUsers.length },
    })
  }),

  // Filtering by query params
  http.get('/api/products', ({ request }) => {
    const url = new URL(request.url)
    const category = url.searchParams.get('category')

    return HttpResponse.json(
      category ? mockProducts.filter((p) => p.category === category) : mockProducts
    )
  }),
]
```

**Multiple values for same parameter:**

```typescript
http.get('/api/items', ({ request }) => {
  const url = new URL(request.url)
  // /api/items?tag=red&tag=blue&tag=green
  const tags = url.searchParams.getAll('tag')  // ['red', 'blue', 'green']

  return HttpResponse.json(
    mockItems.filter((item) => tags.some((tag) => item.tags.includes(tag)))
  )
})
```

Reference: [MSW query parameters](https://mswjs.io/docs/http/intercepting-requests/query-parameters)
