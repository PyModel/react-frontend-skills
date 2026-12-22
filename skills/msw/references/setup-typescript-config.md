---
title: Type Handlers with Generics
impact: MEDIUM
impactDescription: without a body type, request.json() is a union that cannot be destructured or spread under strict
tags: setup, typescript, types, generics, tsconfig
---

## Type Handlers with Generics

`http.*` handlers take three type arguments: path parameters, request body and response body. Use `never` for one you do not need. Without a body type, `request.json()` resolves to `DefaultBodyType` (object, string, number, boolean or null), so reading a property is a type error.

**Incorrect (untyped request body):**

```typescript
import { http, HttpResponse } from 'msw/http'

export const handlers = [
  http.post('/api/user', async ({ request }) => {
    const { name } = await request.json()
    return HttpResponse.json({ id: '1', name })
  }),
]
```

**Correct (params, request body and response body):**

```typescript
import { http, HttpResponse } from 'msw/http'

interface CreateUserBody {
  name: string
}

interface CreatedUser {
  id: string
  name: string
}

export const handlers = [
  http.get<{ id: string }, never, CreatedUser>('/api/user/:id', ({ params }) => {
    return HttpResponse.json({ id: params.id, name: 'John' })
  }),
  http.post<never, CreateUserBody, CreatedUser>('/api/user', async ({ request }) => {
    const { name } = await request.json()
    return HttpResponse.json({ id: '1', name }, { status: 201 })
  }),
]
```

**tsconfig:** MSW needs TypeScript 5.9 or later and no compiler option of its own. Its subpaths (`msw/http`, `msw/graphql`) resolve through package `exports`, which every `moduleResolution` in TypeScript 7 reads. MSW is ESM-only, so with `module: "node16"` or `"node18"` the importing package also needs `"type": "module"`.

Reference: [Using with TypeScript](https://mswjs.io/guides/best-practices/typescript)
