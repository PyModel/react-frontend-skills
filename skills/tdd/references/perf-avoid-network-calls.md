---
title: Eliminate Network Calls in Unit Tests
impact: HIGH
impactDescription: a test that reaches a server fails when the server or its data changes
tags: perf, network, mocking, msw
---

## Eliminate Network Calls in Unit Tests

Answer HTTP requests inside the test process with MSW. The code under test still calls `fetch` and handles the response as in production.

**Incorrect (needs a running server with a user 123):**

```typescript
import { expect, it } from 'vitest'

it('loads a user', async () => {
  expect(await fetchUser('123')).toEqual({ id: '123', name: 'Alice' })
})
```

**Correct (the response is part of the test):**

```typescript
import { http, HttpResponse } from 'msw/http'
import { setupServer } from 'msw/node'
import { afterAll, afterEach, beforeAll, expect, it } from 'vitest'

const server = setupServer()

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

it('loads a user', async () => {
  server.use(http.get('*/api/users/123', () => HttpResponse.json({ id: '123', name: 'Alice' })))
  expect(await fetchUser('123')).toEqual({ id: '123', name: 'Alice' })
})

it('reports a missing user', async () => {
  server.use(http.get('*/api/users/404', () => new HttpResponse(null, { status: 404 })))
  await expect(fetchUser('404')).rejects.toThrow('User 404 not found')
})
```

- Put the three hooks in the setup file. `onUnhandledFrame: 'error'` rejects a request without a handler, so it does not reach the network.
- A stub of `globalThis.fetch` accepts a wrong URL, method or body. See the `msw` skill.

Reference: [Vitest: mocking requests](https://vitest.dev/guide/mocking/requests), [MSW](https://mswjs.io/docs/)
