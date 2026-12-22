---
title: Use Builder Pattern for Complex Objects
impact: LOW
impactDescription: a named step such as withDiscount(10) replaces nested data in the test
tags: data, builder, complex-objects, fluent
---

## Use Builder Pattern for Complex Objects

Start with a factory (see [data-use-factories](data-use-factories.md)). Add a builder when the tests need many combinations of nested parts, and the overrides are hard to read.

**Incorrect (each test repeats the nested structure):**

```typescript
import { expect, it } from 'vitest'

it('adds the express fee after the discount', () => {
  const order = createPurchase({
    lines: [{ name: 'Any Product', price: 100, quantity: 1 }],
    discount: { code: 'ANY', percent: 10 },
    shipping: { method: 'express', address: { city: 'Any City', zip: '00000' } },
  })
  expect(calculatePrice(order)).toBe(105)
})
```

**Correct (each step returns a new builder):**

```typescript
import { expect, it } from 'vitest'

function purchase(data: Purchase = createPurchase()) {
  return {
    withLine: (price: number, quantity = 1) =>
      purchase({ ...data, lines: [...data.lines, { name: 'Any Product', price, quantity }] }),
    withDiscount: (percent: number) => purchase({ ...data, discount: { code: 'ANY', percent } }),
    withExpressShipping: () =>
      purchase({ ...data, shipping: { method: 'express', address: { city: 'Any City', zip: '00000' } } }),
    build: () => data,
  }
}

it('adds the express fee after the discount', () => {
  const order = purchase().withLine(100).withDiscount(10).withExpressShipping().build()
  expect(calculatePrice(order)).toBe(105)
})
```

A builder that changes itself and returns `this` leaks: two orders built from one base share every later step.

Reference: [Test Data Builders, Nat Pryce](https://web.archive.org/web/2024/http://www.natpryce.com/articles/000714.html)
