---
title: Write the Test Before the Implementation
impact: CRITICAL
impactDescription: a test written after the code tends to confirm what the code does, including its bugs
tags: cycle, red-phase, test-first, tdd-fundamentals
---

## Write the Test Before the Implementation

The first test is the first caller of your code. It fixes the name, the arguments and the result before an implementation exists. Take the expected value from the requirement, never from the output of the code.

**Incorrect (the expected value was copied from the output, so the typo 0.02 is now "tested"):**

```typescript
import { expect, it } from 'vitest'

function calculateDiscount(price: number, tier: string): number {
  return tier === 'premium' ? price * 0.02 : price * 0.1
}

it('calculates the discount', () => {
  expect(calculateDiscount(100, 'premium')).toBe(2)
})
```

**Correct (one failing test, then the code for it):**

```typescript
import { expect, it } from 'vitest'

// 1. Requirement: premium customers get 20% off
it('gives premium customers 20% off', () => {
  expect(calculateDiscount(100, 'premium')).toBe(20)
})

// 2. Just enough code. The next test, for regular customers, adds the condition
function calculateDiscount(price: number, tier: 'premium' | 'regular'): number {
  return price * 0.2
}
```

Write one test at a time. Tests written in bulk have to change together when the first one shows that the interface is wrong.

Reference: [Canon TDD, Kent Beck](https://newsletter.kentbeck.com/p/canon-tdd)
