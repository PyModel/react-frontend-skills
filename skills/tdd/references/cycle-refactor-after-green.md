---
title: Refactor While the Tests Are Green
impact: HIGH
impactDescription: green tests show at once when a cleanup changes behavior
tags: cycle, refactor-phase, clean-code, continuous-improvement
---

## Refactor While the Tests Are Green

After every green run, read the new code and the test, and improve what is unclear. Keep this step separate from making a test pass. When a test fails during a cleanup, undo the last change.

**Incorrect (stops at green, and the next reader has to decode it):**

```typescript
type Order = { items: { price: number }[]; taxRate: number }

function calculateTotal(order: Order): number {
  let t = 0
  for (let i = 0; i < order.items.length; i++) t = t + (order.items[i]?.price ?? 0)
  t = t + t * order.taxRate
  return t
}
```

**Correct (same behavior, same test, clear names):**

```typescript
import { expect, it } from 'vitest'

type Order = { items: { price: number }[]; taxRate: number }

function calculateTotal({ items, taxRate }: Order): number {
  const subtotal = items.reduce((sum, item) => sum + item.price, 0)
  return subtotal + subtotal * taxRate
}

it('adds tax to the sum of the items', () => {
  expect(calculateTotal({ items: [{ price: 100 }, { price: 50 }], taxRate: 0.1 })).toBe(165)
})
```

- Run the tests after each small change.
- Stop when the code is clear. Two similar lines do not need an abstraction yet.
- Add no behavior in this step. New behavior starts with a failing test.

Reference: [Canon TDD, Kent Beck](https://newsletter.kentbeck.com/p/canon-tdd), [Test Driven Development, Martin Fowler](https://martinfowler.com/bliki/TestDrivenDevelopment.html)
