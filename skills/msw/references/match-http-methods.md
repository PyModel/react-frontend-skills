---
title: Match HTTP Methods Explicitly
impact: MEDIUM
impactDescription: a request with the wrong method fails instead of receiving another method's response
tags: match, methods, http, get, post, put, delete
---

## Match HTTP Methods Explicitly

Use the handler for the method you mock: `http.get`, `post`, `put`, `patch`, `delete`, `head` or `options`. `http.all` answers every method, so a request that your code sends with the wrong one still succeeds.

**Incorrect (a DELETE also receives the user):**

```typescript
http.all('/api/user/:id', () => {
  return HttpResponse.json({ id: '1', name: 'John' })
})
```

**Correct (one handler per method):**

```typescript
import { http, HttpResponse } from 'msw/http'

interface UserInput {
  name: string
}

export const handlers = [
  http.get('/api/user/:id', ({ params }) => {
    return HttpResponse.json({ id: params.id, name: 'John' })
  }),
  http.post<never, UserInput>('/api/user', async ({ request }) => {
    const { name } = await request.json()
    return HttpResponse.json({ id: '2', name }, { status: 201 })
  }),
  http.patch<{ id: string }, Partial<UserInput>>('/api/user/:id', async ({ params, request }) => {
    const { name = 'John' } = await request.json()
    return HttpResponse.json({ id: params.id, name })
  }),
  http.delete('/api/user/:id', () => {
    return new HttpResponse(null, { status: 204 })
  }),
]
```

- Do not mock CORS preflights for the browser: an `OPTIONS` preflight never reaches the MSW worker. happy-dom does send one for a cross-origin `fetch`; answer it with `http.options`.

Reference: [http API](https://mswjs.io/api/http)
