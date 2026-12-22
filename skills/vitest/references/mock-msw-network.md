---
title: Use MSW for Network Request Mocking
impact: HIGH
impactDescription: a stubbed fetch accepts any URL, method and body, so a broken request still passes
tags: mock, msw, network, api-mocking, http, fetch
---

## Use MSW for Network Request Mocking

MSW answers requests below `fetch`. The URL, method, headers and body are really built, and your response handling runs on a real `Response`.

**Incorrect (passes when getUser() calls the wrong URL):**

```typescript
import { expect, it, vi } from 'vitest'

it('fetches the user', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ id: 1, name: 'Alice' }),
  }))
  expect((await api.getUser(1)).name).toBe('Alice')
})
```

**Correct (one server for all tests, in the setup file):**

```typescript
// vitest.setup.ts
import { afterAll, afterEach, beforeAll } from 'vitest'
import { server } from './mocks/node'

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())
```

**Correct (override one response in a test):**

```typescript
import { http, HttpResponse } from 'msw/http'
import { expect, it } from 'vitest'
import { server } from './mocks/node'

it('reports a missing user', async () => {
  server.use(
    http.get('*/api/users/:id', () => new HttpResponse(null, { status: 404 })),
  )
  await expect(api.getUser(999)).rejects.toThrow('User not found')
})
```

For handlers, setup and debugging, use the `msw` skill.

Reference: [Vitest: mocking requests](https://vitest.dev/guide/mocking/requests), [MSW](https://mswjs.io/docs/)
