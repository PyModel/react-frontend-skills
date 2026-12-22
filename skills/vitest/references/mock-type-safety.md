---
title: Type Mocks with vi.mocked
impact: MEDIUM
impactDescription: a wrong mock value fails to compile instead of testing a shape the API never returns
tags: mock, typescript, type-safety, vi.mocked, vi.fn
---

## Type Mocks with vi.mocked

`vi.mocked(fn)` returns the same function with the mock methods, typed after the original. It works on an import that `vi.mock` replaced.

**Incorrect (the cast accepts a user without an email):**

```typescript
import { expect, it, vi } from 'vitest'
import { fetchUser } from './api'

vi.mock('./api')

it('loads the user', async () => {
  (fetchUser as any).mockResolvedValue({ name: 'Alice' })
  expect((await fetchUser(1)).name).toBe('Alice')
})
```

**Correct (checked against the return type):**

```typescript
import { expect, it, vi } from 'vitest'

vi.mock('./api')

it('loads the user', async () => {
  vi.mocked(fetchUser).mockResolvedValue({ id: 1, name: 'Alice', email: 'alice@test.com' })
  expect((await fetchUser(1)).name).toBe('Alice')
})
```

**Correct (only some fields matter):**

```typescript
vi.mocked(fetchUser, { partial: true }).mockResolvedValue({ name: 'Alice' })
```

For a mock without an original, give `vi.fn` the function type: `vi.fn<(id: number) => Promise<User>>()`.

Reference: [vi.mocked](https://vitest.dev/api/vi#vi-mocked)
