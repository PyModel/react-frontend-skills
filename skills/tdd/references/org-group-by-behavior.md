---
title: Group Tests by Behavior Not Method
impact: MEDIUM
impactDescription: one test per method leaves the second behavior of that method untested
tags: org, grouping, behavior, describe-blocks
---

## Group Tests by Behavior Not Method

One method can have several behaviors, and one behavior can need several methods. Write one test per behavior, and group the tests by what the user of the code wants to do.

**Incorrect (one test per method; the overdraft case has no place):**

```typescript
import { describe, it } from 'vitest'

describe('Account', () => {
  it('deposit', () => {})
  it('withdraw', () => {})
  it('getBalance', () => {})
})
```

**Correct (groups and names are behavior):**

```typescript
import { describe, it } from 'vitest'

describe('Account', () => {
  describe('withdrawing money', () => {
    it('reduces the balance', () => {})
    it('rejects an amount above the balance', () => {})
    it('allows an overdraft up to the agreed limit', () => {})
  })

  describe('closing the account', () => {
    it('pays out the remaining balance', () => {})
    it('rejects later deposits', () => {})
  })
})
```

For a module of independent functions, one `describe` per function is fine. Keep one or two levels.

Reference: [Software Engineering at Google: test behaviors, not methods](https://abseil.io/resources/swe-book/html/ch12.html), [Vitest: grouping with describe](https://vitest.dev/guide/learn/testing-in-practice#grouping-with-describe)
