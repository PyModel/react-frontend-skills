---
title: Group Handlers by Domain
impact: MEDIUM
impactDescription: keeps handler files readable and lets a test load only the domains it needs
tags: handler, organization, domain, modules, scalability
---

## Group Handlers by Domain

Split a large handlers list into one file per domain and compose them in an index file. Each file stays readable, and a test can apply one domain with `server.use(...userHandlers)`.

**Incorrect (unrelated endpoints share one growing file):**

```typescript
// mocks/handlers.ts
export const handlers = [
  // User endpoints
  http.get('/api/user', () => { /* ... */ }),
  http.post('/api/user', () => { /* ... */ }),
  http.delete('/api/user/:id', () => { /* ... */ }),
  // Auth endpoints
  http.post('/api/login', () => { /* ... */ }),
  http.post('/api/logout', () => { /* ... */ }),
  // Product endpoints
  http.get('/api/products', () => { /* ... */ }),
  // ... every other domain of the API
]
```

**Correct (domain-organized handlers):**

```typescript
// mocks/handlers/user.ts
import { http, HttpResponse } from 'msw/http'

export const userHandlers = [
  http.get('/api/user', () => {
    return HttpResponse.json({ id: '1', name: 'John' })
  }),
  http.post<never, { name: string }>('/api/user', async ({ request }) => {
    const { name } = await request.json()
    return HttpResponse.json({ id: '2', name }, { status: 201 })
  }),
  http.delete('/api/user/:id', () => {
    return new HttpResponse(null, { status: 204 })
  }),
]
```

```typescript
// mocks/handlers/auth.ts
import { http, HttpResponse } from 'msw/http'

export const authHandlers = [
  http.post<never, { email?: string }>('/api/login', async ({ request }) => {
    const { email } = await request.json()
    if (!email) return HttpResponse.json({ error: 'Email required' }, { status: 400 })
    return HttpResponse.json({ token: 'jwt-token' })
  }),
  http.post('/api/logout', () => {
    return new HttpResponse(null, { status: 200 })
  }),
]
```

```typescript
// mocks/handlers/index.ts - compose all handlers
import { userHandlers } from './user'
import { authHandlers } from './auth'
import { productHandlers } from './products'

export const handlers = [
  ...userHandlers,
  ...authHandlers,
  ...productHandlers,
]
```

**When NOT to use this pattern:**
- A handlers file that is still easy to scan needs no split

Reference: [Structuring handlers](https://mswjs.io/guides/best-practices/structuring-handlers#group-handlers)
