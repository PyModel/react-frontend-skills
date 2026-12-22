---
title: Avoid Shared Mutable State Between Tests
impact: HIGH
impactDescription: a test that needs another test to run first fails when you run it alone
tags: isolate, shared-state, independence, determinism
---

## Avoid Shared Mutable State Between Tests

Each test creates the state that it changes. Then you can run one test, change the order, or delete a test without an effect on the others.

**Incorrect (the second test fails with `it.only` or in another order):**

```typescript
import { expect, it } from 'vitest'

const cart = createCart()

it('adds an item', () => {
  cart.add('book')
  expect(cart.items).toEqual(['book'])
})

it('adds a second item', () => {
  cart.add('pen')
  expect(cart.items).toEqual(['book', 'pen'])
})
```

**Correct (each test has its own cart, with the state that it needs):**

```typescript
import { expect, it } from 'vitest'

it('adds an item', () => {
  const cart = createCart()
  cart.add('book')
  expect(cart.items).toEqual(['book'])
})

it('adds a second item', () => {
  const cart = createCart(['book'])
  cart.add('pen')
  expect(cart.items).toEqual(['book', 'pen'])
})
```

To find hidden dependencies, run `npx vitest run --sequence.shuffle.tests`.

Reference: [Eradicating Non-Determinism in Tests, Martin Fowler](https://martinfowler.com/articles/nonDeterminism.html)
