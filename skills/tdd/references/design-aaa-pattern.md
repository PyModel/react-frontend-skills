---
title: Follow the Arrange-Act-Assert Pattern
impact: MEDIUM
impactDescription: a reader finds the action under test without reading the setup
tags: design, aaa, arrange-act-assert, structure
---

## Follow the Arrange-Act-Assert Pattern

Prepare the data, do one action, then check the result. Separate the three parts with blank lines. Comments are not necessary.

**Incorrect (three actions, with checks between them):**

```typescript
import { expect, it } from 'vitest'

it('processes an order', () => {
  const cart = new Cart()
  cart.add({ name: 'Book', price: 100 })
  expect(cart.items).toHaveLength(1)
  const order = cart.checkout()
  expect(order.status).toBe('pending')
  order.pay()
  expect(order.status).toBe('paid')
})
```

**Correct (one action per test):**

```typescript
import { expect, it } from 'vitest'

it('creates a pending order with the cart total', () => {
  const cart = new Cart()
  cart.add({ name: 'Book', price: 100 })

  const order = cart.checkout()

  expect(order).toMatchObject({ status: 'pending', total: 100 })
})

it('marks an order as paid', () => {
  const order = new Order({ total: 100 })

  order.pay()

  expect(order.status).toBe('paid')
})
```

An end-to-end test of a user journey is the exception. It has several actions, because the sequence is the behavior.

Reference: [Vitest: structuring a test](https://vitest.dev/guide/learn/testing-in-practice#structuring-a-test)
