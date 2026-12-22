---
title: Test Edge Cases and Boundaries
impact: MEDIUM
impactDescription: a happy-path test stays green when a limit is off by one
tags: assert, edge-cases, boundaries, test.each, error-handling
---

## Test Edge Cases and Boundaries

Test both sides of each limit and every error path. A table keeps the cases readable. Skip inputs that TypeScript already rejects, unless the value comes from outside, such as JSON or a form.

**Incorrect (also passes with `percent >= 100` instead of `percent > 100`):**

```typescript
import { expect, it } from 'vitest'

it('applies a discount', () => {
  expect(applyDiscount(100, 10)).toBe(90)
})
```

**Correct (limits and errors):**

```typescript
import { expect, it } from 'vitest'

it.each([
  { price: 100, percent: 0, total: 100 },
  { price: 100, percent: 10, total: 90 },
  { price: 100, percent: 100, total: 0 },
  { price: 0, percent: 50, total: 0 },
])('$price with $percent% off is $total', ({ price, percent, total }) => {
  expect(applyDiscount(price, percent)).toBe(total)
})

it.each([-1, 101])('rejects a discount of %i percent', (percent) => {
  expect(() => applyDiscount(100, percent)).toThrow(RangeError)
})
```

| Input | Values to try |
|-------|---------------|
| Number | 0, the limit, the limit ± 1, NaN |
| String | Empty, only spaces, longer than the field allows |
| List | Empty, one item, more than one page |
| Request | Error status, empty result, slow response |

Reference: [Vitest: testing edge cases](https://vitest.dev/guide/learn/testing-in-practice#testing-edge-cases)
