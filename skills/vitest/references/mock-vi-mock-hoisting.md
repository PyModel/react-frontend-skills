---
title: Understand vi.mock Hoisting
impact: HIGH
impactDescription: a factory that reads a const of the test file fails before any test runs
tags: mock, vi.mock, vi.hoisted, vi.doMock, hoisting, module-mocking
---

## Understand vi.mock Hoisting

Vitest moves `vi.mock` above all imports. The factory runs when the module is first imported, before the rest of the file, so a `const` of the file has no value yet.

**Incorrect (Cannot access 'user' before initialization):**

```typescript
import { vi } from 'vitest'

const user = { id: 1, name: 'Alice', email: 'alice@test.com' }

vi.mock('./api', () => ({
  fetchUser: vi.fn().mockResolvedValue(user),
}))
```

**Correct (vi.hoisted runs before the mocks):**

```typescript
import { expect, it, vi } from 'vitest'

const { user } = vi.hoisted(() => ({
  user: { id: 1, name: 'Alice', email: 'alice@test.com' },
}))

vi.mock('./api', () => ({
  fetchUser: vi.fn().mockResolvedValue(user),
}))

it('loads the user', async () => {
  expect(await fetchUser(1)).toEqual(user)
})
```

**Correct (set the value in the test instead):**

```typescript
import { expect, it, vi } from 'vitest'

vi.mock('./api')

it('loads the user', async () => {
  const user = { id: 1, name: 'Alice', email: 'alice@test.com' }
  vi.mocked(fetchUser).mockResolvedValue(user)
  expect(await fetchUser(1)).toEqual(user)
})
```

**A mock for one test only:** call `vi.doMock`, which is not hoisted, and import the module after it.

```typescript
import { expect, it, vi } from 'vitest'

it('uses the fallback user', async () => {
  vi.resetModules()
  vi.doMock('./api', () => ({ fetchUser: vi.fn().mockResolvedValue(null) }))
  const { loadProfile } = await import('./profile')

  expect(await loadProfile(1)).toEqual({ name: 'Guest' })
  vi.doUnmock('./api')
})
```

`vi.mock`, `vi.unmock` and `vi.hoisted` must be at the top level of the module. Inside `describe`, `it` or a hook they fail the whole file.

Reference: [vi.mock](https://vitest.dev/api/vi#vi-mock)
