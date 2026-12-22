---
title: Keep only and skip Out of Commits
impact: LOW
impactDescription: a committed only skips the other tests of its file on every local run
tags: org, skip, only, todo, fails, ci, lint
---

## Keep only and skip Out of Commits

Vitest fails a run with `.only` when `CI` is set. Without that variable, for example in a git hook, the rest of the file is skipped and the run is green. A skipped test never fails, so nobody notices it.

**Incorrect (hides a broken test):**

```typescript
import { expect, it } from 'vitest'

it.only('formats prices', () => {
  expect(formatPrice(10, 'USD')).toBe('$10.00')
})

it.skip('formats negative prices', () => {
  expect(formatPrice(-5.5, 'USD')).toBe('-$5.50')
})
```

**Correct (the state of each test is visible):**

```typescript
import { expect, it } from 'vitest'

// A known bug: fails as soon as the bug is fixed, so the marker must go
it.fails('formats negative prices (#1234)', () => {
  expect(formatPrice(-5.5, 'USD')).toBe('-$5.50')
})

// Runs where it can
it.skipIf(process.platform === 'win32')('reads the unix socket', () => {})

// Not written yet; listed in the report
it.todo('formats prices in JPY')
```

**Check it locally too:**

```bash
npx vitest run --allowOnly=false
```

In the editor, the rules `vitest/no-focused-tests` and `vitest/no-disabled-tests` of `@vitest/eslint-plugin` report both.

Reference: [allowOnly](https://vitest.dev/config/allowonly), [test.fails](https://vitest.dev/api/test#test-fails)
