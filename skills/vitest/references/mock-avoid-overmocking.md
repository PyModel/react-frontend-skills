---
title: Mock the Boundary, Not Your Own Modules
impact: HIGH
impactDescription: a test that replaces every collaborator still passes when the real code is broken
tags: mock, over-mocking, test-quality, false-positives, boundaries
---

## Mock the Boundary, Not Your Own Modules

Replace what you cannot run in a test: the network, the clock, randomness. Run your own modules for real, and assert the result instead of the calls between them.

**Incorrect (passes even if validation and saving are both broken):**

```typescript
import { expect, it, vi } from 'vitest'
import { database } from './database'
import { createUser } from './userService'
import { validator } from './validator'

vi.mock('./database')
vi.mock('./validator')

it('creates a user', async () => {
  vi.mocked(validator.validate).mockReturnValue(true)
  vi.mocked(database.insert).mockResolvedValue({ id: 1 })

  await createUser({ name: 'Alice', email: 'alice@test.com' })

  expect(validator.validate).toHaveBeenCalled()
  expect(database.insert).toHaveBeenCalled()
})
```

**Correct (real validation, mocked HTTP):**

```typescript
import { http, HttpResponse } from 'msw/http'
import { expect, it } from 'vitest'
import { server } from './mocks/node'
import { createUser } from './userService'

it('creates a user', async () => {
  server.use(
    http.post<never, { name: string; email: string }>('*/api/users', async ({ request }) => {
      return HttpResponse.json({ id: 1, ...(await request.json()) }, { status: 201 })
    }),
  )

  await expect(createUser({ name: 'Alice', email: 'alice@test.com' })).resolves.toMatchObject({
    id: 1,
    name: 'Alice',
  })
})

it('rejects an invalid email', async () => {
  await expect(createUser({ name: 'Bob', email: 'invalid' })).rejects.toThrow('Invalid email')
})
```

| Mock | Keep real |
|------|-----------|
| HTTP APIs (MSW) | Validation, calculations, formatting |
| Time and random values | Your own hooks, stores and utilities |
| Payment, email and other third-party SDKs | The database, when a test instance is fast enough |

Reference: [Vitest: when to mock](https://vitest.dev/guide/learn/testing-in-practice#when-to-mock)
