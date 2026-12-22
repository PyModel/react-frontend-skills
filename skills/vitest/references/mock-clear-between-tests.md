---
title: Reset Mock Implementations Between Tests
impact: HIGH
impactDescription: Vitest clears the calls of a mock before each test, but a return value set in one test stays for the next
tags: mock, mockReset, resetAllMocks, clearMocks, restoreMocks, test-isolation
---

## Reset Mock Implementations Between Tests

`clearMocks` is on by default, so every test starts with an empty call history. Implementations are not cleared. Set `mockReset: true` to put each mock back to its initial implementation before every test.

**Incorrect (the second test still sees an admin):**

```typescript
import { expect, it, vi } from 'vitest'

const isAdmin = vi.fn(() => false)

it('allows admins', () => {
  isAdmin.mockReturnValue(true)
  expect(isAdmin()).toBe(true)
})

it('blocks everyone else', () => {
  expect(isAdmin()).toBe(false)
})
```

**Correct (reset before every test):**

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    mockReset: true, // vi.fn and automocks: back to the initial implementation
    restoreMocks: true, // vi.spyOn: back to the real method
  },
})
```

| Method | Config option | Clears calls | Resets implementation | Restores the real method |
|--------|---------------|--------------|-----------------------|--------------------------|
| `vi.clearAllMocks()` | `clearMocks` (default) | Yes | No | No |
| `vi.resetAllMocks()` | `mockReset` | Yes | Yes, `vi.fn(impl)` goes back to `impl` | No |
| `vi.restoreAllMocks()` | `restoreMocks` | No | No | Yes, `vi.spyOn` only |

- Calls recorded in a setup file, at module level or in `beforeAll` are cleared before the first test. Assert them where they happen.
- Set return values in the test or in `beforeEach`. With `mockReset`, a `mockReturnValue()` at module level is gone when the test runs.

Reference: [vi.resetAllMocks](https://vitest.dev/api/vi#vi-resetallmocks), [mockReset](https://vitest.dev/config/mockreset)
