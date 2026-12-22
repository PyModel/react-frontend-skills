---
title: Create Custom Matchers for Domain Assertions
impact: LOW
impactDescription: one matcher replaces a repeated group of assertions, with a message in domain terms
tags: assert, custom-matchers, expect-extend, domain
---

## Create Custom Matchers for Domain Assertions

When several tests repeat the same group of checks for a domain rule, give the rule a name with `expect.extend`.

**Incorrect (the rule "balanced" is spelled out in every test):**

```typescript
import { expect, it } from 'vitest'

it('books a payment', () => {
  const entry = bookPayment(100)
  const debit = entry.lines.reduce((sum, line) => sum + line.debit, 0)
  const credit = entry.lines.reduce((sum, line) => sum + line.credit, 0)
  expect(debit).toBe(credit)
})
```

**Correct (a typed matcher; `expect.extend` belongs in the setup file):**

```typescript
import { expect, it } from 'vitest'

declare module 'vitest' {
  interface Matchers<R, T> {
    toBeBalanced: () => R
  }
}

expect.extend({
  toBeBalanced(received: Entry) {
    const debit = received.lines.reduce((sum, line) => sum + line.debit, 0)
    const credit = received.lines.reduce((sum, line) => sum + line.credit, 0)
    return {
      pass: debit === credit,
      message: () => `expected entry${this.isNot ? ' not' : ''} to be balanced`,
      actual: debit,
      expected: credit,
    }
  },
})

it('books a payment', () => {
  expect(bookPayment(100)).toBeBalanced()
})
```

- Do not invert `pass` for `.not`. Vitest does that.
- Test the matcher itself with one entry that passes and one that fails.

Reference: [Vitest: extending matchers](https://vitest.dev/guide/extending-matchers)
