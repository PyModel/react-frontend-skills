---
title: Use Test Factories for Complex Test Data
impact: MEDIUM
impactDescription: a new required field is added in one factory instead of in every test
tags: setup, factories, test-data, fixtures, maintainability
---

## Use Test Factories for Complex Test Data

Build objects with a function that supplies valid defaults. The test then shows only the values that matter for its result.

**Incorrect (which of these fields decides the total?):**

```typescript
import { expect, it } from 'vitest'

it('totals all items', () => {
  const order: Order = {
    id: '456',
    customerId: 'cust-2',
    items: [
      { productId: 'prod-1', name: 'Widget', price: 10, quantity: 2 },
      { productId: 'prod-2', name: 'Gadget', price: 20, quantity: 1 },
    ],
    status: 'pending',
    createdAt: new Date(),
  }
  expect(calculateTotal(order)).toBe(40)
})
```

**Correct (factories with overrides):**

```typescript
import { expect, it } from 'vitest'

const createItem = (overrides: Partial<OrderItem> = {}): OrderItem => ({
  productId: 'prod-1',
  name: 'Widget',
  price: 10,
  quantity: 1,
  ...overrides,
})

const createOrder = (overrides: Partial<Order> = {}): Order => ({
  id: 'order-1',
  customerId: 'cust-1',
  items: [createItem()],
  status: 'pending',
  createdAt: new Date('2026-01-01'),
  ...overrides,
})

it('totals all items', () => {
  const order = createOrder({
    items: [createItem({ price: 10, quantity: 2 }), createItem({ price: 20 })],
  })
  expect(calculateTotal(order)).toBe(40)
})
```

Declare the return type. TypeScript then reports a factory that no longer matches the type.

Reference: [Vitest test context](https://vitest.dev/guide/test-context)
