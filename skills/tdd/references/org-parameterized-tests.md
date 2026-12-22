---
title: Use Parameterized Tests for Variations
impact: MEDIUM
impactDescription: a new case is one line, and each case is reported as its own test
tags: org, parameterized, data-driven, test-each
---

## Use Parameterized Tests for Variations

When tests differ only in input and expected value, put the values in a table with `it.each`.

**Incorrect (the same test three times):**

```typescript
import { expect, it } from 'vitest'

it('rejects a missing @', () => {
  expect(validateEmail('user.example.com').valid).toBe(false)
})
it('rejects a missing domain', () => {
  expect(validateEmail('user@').valid).toBe(false)
})
it('rejects a missing name', () => {
  expect(validateEmail('@example.com').valid).toBe(false)
})
```

**Correct (one row per case, with the reason in the title):**

```typescript
import { expect, it } from 'vitest'

it.each([
  { email: 'user.example.com', reason: 'missing @' },
  { email: 'user@', reason: 'missing domain' },
  { email: '@example.com', reason: 'missing name' },
])('rejects $email: $reason', ({ email, reason }) => {
  expect(validateEmail(email)).toEqual({ valid: false, reason })
})

it.each(['user@example.com', 'first.last+tag@example.com'])('accepts %s', (email) => {
  expect(validateEmail(email)).toEqual({ valid: true })
})
```

- Use a second table for another behavior. A column such as `shouldThrow` brings a condition into the test.
- During TDD, add one row, see it fail, then write the code for it.
- `it.for` also passes the test context, which concurrent tests need for `expect`.

Reference: [Vitest test.each](https://vitest.dev/api/test#test-each)
