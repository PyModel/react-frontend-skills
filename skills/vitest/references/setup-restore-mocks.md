---
title: Restore Spies After Each Test
impact: CRITICAL
impactDescription: a method replaced with vi.spyOn stays replaced for every later test in the file
tags: setup, mocks, restoreAllMocks, vi.restoreAllMocks, isolation
---

## Restore Spies After Each Test

`vi.spyOn` replaces the real method until it is restored. `restoreMocks: true` or `vi.restoreAllMocks()` restores every spy. Neither touches `vi.fn()` mocks or automocks (see [mock-clear-between-tests](mock-clear-between-tests.md)).

**Incorrect (the second test still gets the rejection):**

```typescript
import { expect, it, vi } from 'vitest'
import * as users from './users'

it('handles API errors', async () => {
  vi.spyOn(users, 'fetchUser').mockRejectedValue(new Error('Network error'))
  await expect(users.fetchUser(1)).rejects.toThrow('Network error')
})

it('fetches user data', async () => {
  expect((await users.fetchUser(1)).name).toBe('Alice')
})
```

**Correct (in the config, for every file):**

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    restoreMocks: true, // before each test
  },
})
```

**Correct (in one file):**

```typescript
import { afterEach, vi } from 'vitest'

afterEach(() => {
  vi.restoreAllMocks()
})
```

**Correct (for one block; restores at the end of the scope):**

```typescript
it('logs a warning', () => {
  using warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  parse('')
  expect(warn).toHaveBeenCalledOnce()
})
```

There is no `--restoreMocks` CLI flag. The option restores spies globally, so it can undo a spy that another concurrent test still uses. In suites with `test.concurrent`, use `using` instead.

Reference: [vi.restoreAllMocks](https://vitest.dev/api/vi#vi-restoreallmocks), [restoreMocks](https://vitest.dev/config/restoremocks)
