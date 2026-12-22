---
title: Avoid Logic in Tests
impact: MEDIUM
impactDescription: an expected value that the test computes can contain the same bug as the code
tags: design, simplicity, no-logic, straightforward
---

## Avoid Logic in Tests

Write the expected value as a literal. A test that repeats the calculation of the code agrees with it, also when both are wrong. Loops and conditions in a test can have bugs too.

**Incorrect (passes for any value of EXPRESS_FACTOR):**

```typescript
import { expect, it } from 'vitest'

it('calculates shipping', () => {
  for (const type of ['standard', 'express'] as const) {
    const expected = type === 'express' ? 100 * EXPRESS_FACTOR : 100
    expect(calculateShipping({ type, basePrice: 100 })).toBe(expected)
  }
})
```

**Correct (literals, and a table instead of a loop):**

```typescript
import { expect, it } from 'vitest'

it.each([
  { type: 'standard', total: 100 },
  { type: 'express', total: 150 },
] as const)('$type shipping for 100 costs $total', ({ type, total }) => {
  expect(calculateShipping({ type, basePrice: 100 })).toBe(total)
})
```

A loop also stops at the first failed case. `it.each` reports each case as its own test.

Reference: [Don't Put Logic in Tests, Google Testing Blog](https://testing.googleblog.com/2014/07/testing-on-toilet-dont-put-logic-in.html)
