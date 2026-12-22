---
title: Verify the Test Fails Before Writing Code
impact: CRITICAL
impactDescription: a test that was never red may be unable to fail
tags: cycle, red-phase, failing-test, validation
---

## Verify the Test Fails Before Writing Code

Run the new test and read the failure before you write the code. It must fail for the expected reason: the behavior is missing. An import error or a typo does not count.

**Incorrect (green on the first run, and nobody asked why):**

```typescript
import { expect, it } from 'vitest'

it('rejects an address without a domain', () => {
  // Also passes when validateEmail accepts the address
  expect(validateEmail('user@')).toBeDefined()
})
```

**Correct (red for the right reason, then green):**

```typescript
import { expect, it } from 'vitest'

// Run 1: error, validateEmail does not exist  -> add a stub that returns { valid: true }
// Run 2: fails, received { valid: true }      -> the test sees the missing behavior
// Run 3: passes after the implementation
it('rejects an address without a domain', () => {
  expect(validateEmail('user@')).toEqual({ valid: false, reason: 'missing domain' })
})
```

If a new test passes at once, the behavior already exists or the test is wrong. Break the code for a moment to find out which.

For a bug, first write the test that reproduces it. If that test is green, you have not found the bug yet.

Reference: [Red-Green-Refactor, James Shore](https://www.jamesshore.com/v2/blog/2005/red-green-refactor), [Vitest: fixing bugs with tests](https://vitest.dev/guide/learn/testing-in-practice#fixing-bugs-with-tests)
