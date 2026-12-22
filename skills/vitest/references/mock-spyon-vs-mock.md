---
title: Choose vi.spyOn or vi.mock
impact: HIGH
impactDescription: a module mock without the real exports turns the rest of the module into undefined
tags: mock, vi.spyOn, vi.mock, importOriginal, partial-mocking
---

## Choose vi.spyOn or vi.mock

Use `vi.spyOn` to replace one function for one test. Use `vi.mock` when the module must not run at all, or where exports cannot be spied on: in Browser Mode, and for packages and Node.js built-ins. In a `vi.mock` factory, spread the original exports.

**Incorrect (the module now has only one export):**

```typescript
import { vi } from 'vitest'

// Code that imports formatDate from './dateUtils' fails:
// No "formatDate" export is defined on the "./dateUtils" mock
vi.mock('./dateUtils', () => ({
  getToday: () => '2026-01-01',
}))
```

**Correct (one function, one test):**

```typescript
import { expect, it, vi } from 'vitest'
import { getAgeLabel } from './ageLabel' // imports getToday from './dateUtils'
import * as dateUtils from './dateUtils'

it('computes the age', () => {
  using getToday = vi.spyOn(dateUtils, 'getToday').mockReturnValue('2026-01-01')
  expect(getAgeLabel('2000-01-01')).toBe('26 years')
  expect(getToday).toHaveBeenCalled()
})
```

**Correct (part of a module, whole file):**

```typescript
import { vi } from 'vitest'

vi.mock(import('./dateUtils'), async (importOriginal) => ({
  ...(await importOriginal()),
  getToday: () => '2026-01-01',
}))
```

- `vi.mock('./file', { spy: true })` keeps every implementation and records the calls.
- Neither changes calls inside the mocked module itself. If `getAge()` and `getToday()` are in the same file, `getAge()` calls the real `getToday()`.

Reference: [Vitest: mocking modules](https://vitest.dev/guide/mocking/modules)
