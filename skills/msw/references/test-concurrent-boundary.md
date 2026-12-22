---
title: Use server.boundary() for Concurrent Tests
impact: HIGH
impactDescription: keeps a server.use() override inside the concurrent test that made it
tags: test, concurrent, boundary, isolation, parallel
---

## Use server.boundary() for Concurrent Tests

Concurrent tests in one file share the server, so an override from one test answers requests in the others. `server.boundary()` scopes `server.use()` to one callback with `AsyncLocalStorage`. It exists only on `setupServer`.

**Incorrect (one test's override answers the other test's request):**

```typescript
it.concurrent('fetches user', async () => {
  const response = await fetch('https://api.example.com/user')
  expect(response.ok).toBe(true)
})

it.concurrent('handles error', async () => {
  server.use(
    http.get('https://api.example.com/user', () => {
      return new HttpResponse(null, { status: 500 })
    })
  )
  const response = await fetch('https://api.example.com/user')
  expect(response.status).toBe(500)
})
```

**Correct (boundary-isolated concurrent tests):**

```typescript
import { http, HttpResponse } from 'msw/http'
import { setupServer } from 'msw/node'

const server = setupServer(
  http.get('https://api.example.com/user', () => {
    return HttpResponse.json({ name: 'John' })
  })
)

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterAll(() => server.close())

it.concurrent(
  'fetches user',
  server.boundary(async () => {
    const response = await fetch('https://api.example.com/user')
    const user = await response.json()
    expect(user).toEqual({ name: 'John' })
  })
)

it.concurrent(
  'handles server error',
  server.boundary(async () => {
    // Scoped to this boundary
    server.use(
      http.get('https://api.example.com/user', () => {
        return new HttpResponse(null, { status: 500 })
      })
    )
    const response = await fetch('https://api.example.com/user')
    expect(response.status).toBe(500)
  })
)

```

**Correct (Vitest: one hook wraps every test in the file):**

```typescript
import { aroundEach } from 'vitest'
import { server } from './mocks/node'

aroundEach((runTest) => server.boundary(runTest)())
```

**When NOT to use this pattern:**
- Sequential tests, where `afterEach(() => server.resetHandlers())` is enough. Test files already run in separate workers.

Reference: [server.boundary() API](https://mswjs.io/api/setup-server/boundary)
