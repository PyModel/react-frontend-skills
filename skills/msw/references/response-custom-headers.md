---
title: Mock the Headers Your Code Reads
impact: MEDIUM
impactDescription: pagination, caching and rate-limit code only runs when the mocked response carries its header
tags: response, headers, cookies, cache-control, pagination, rate-limit
---

## Mock the Headers Your Code Reads

Pass `headers` in the second argument of any `HttpResponse` helper when the code under test reads them. Leave out headers that nothing reads. Neither a browser with the MSW worker nor Node's `fetch` checks a mocked response for CORS headers.

**Incorrect (the "next page" link is never rendered, because its header is missing):**

```typescript
http.get('/api/users', () => {
  return HttpResponse.json([{ id: '1' }, { id: '2' }])
})
```

**Correct (the headers that the client uses):**

```typescript
import { http, HttpResponse } from 'msw/http'

export const handlers = [
  // Pagination
  http.get('/api/users', () => {
    return HttpResponse.json([{ id: '1' }, { id: '2' }], {
      headers: {
        'X-Total-Count': '100',
        Link: '</api/users?page=2>; rel="next"',
      },
    })
  }),

  // Revalidation that the app does itself
  http.get('/api/config', ({ request }) => {
    if (request.headers.get('If-None-Match') === '"v1"') {
      return new HttpResponse(null, { status: 304 })
    }
    return HttpResponse.json({ version: 1 }, { headers: { ETag: '"v1"' } })
  }),
]
```

**Correct (override one header in the test that needs it):**

```typescript
it('warns when the rate limit is nearly used up', async () => {
  server.use(
    http.get('/api/data', () => {
      return HttpResponse.json({ data: 'value' }, { headers: { 'X-RateLimit-Remaining': '5' } })
    })
  )

  render(<DataFetcher />)
  expect(await screen.findByText('Rate limit warning')).toBeInTheDocument()
})
```

For `Set-Cookie`, use `HttpResponse`, not the native `Response`, which drops it in the browser. See [advanced-cookies-auth](advanced-cookies-auth.md) for how cookies behave in Node.js.

Reference: [MSW HttpResponse](https://mswjs.io/api/http-response)
