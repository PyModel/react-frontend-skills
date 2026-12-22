---
title: Use Assertion Functions for Validation
impact: MEDIUM
impactDescription: one checked precondition that also narrows the type for the caller
tags: safety, assertion-functions, asserts, validation, narrowing
---

## Use Assertion Functions for Validation

A function with an `asserts value is T` return type throws when the condition is false, and narrows the argument for the code after the call. Use it for a precondition that several functions share, so that the check and the type stay in one place.

**Incorrect (each function repeats the checks, and one check is already missing):**

```typescript
function submitOrder(order: Order | null): void {
  if (!order) throw new Error('Order is required')
  if (order.status !== 'pending') throw new Error('Order must be pending')
  if (order.items.length === 0) throw new Error('Order must have items')
  sendToWarehouse(order)
}

function reserveStock(order: Order | null): void {
  if (!order) throw new Error('Order is required')
  if (order.status !== 'pending') throw new Error('Order must be pending')
  sendToWarehouse(order) // accepts an order without items
}
```

**Correct (one assertion, and the callee requires the narrowed type):**

```typescript
interface PendingOrder extends Order {
  status: 'pending'
  items: [OrderItem, ...OrderItem[]]
}

function assertPendingOrder(order: Order | null): asserts order is PendingOrder {
  if (!order) throw new Error('Order is required')
  if (order.status !== 'pending') throw new Error('Order must be pending')
  if (order.items.length === 0) throw new Error('Order must have items')
}

function submitOrder(order: Order | null): void {
  assertPendingOrder(order)
  shipPending(order)
}

declare function shipPending(order: PendingOrder): void
```

**Generic form:**

```typescript
function assertDefined<T>(value: T, name: string): asserts value is NonNullable<T> {
  if (value === null || value === undefined) throw new Error(`${name} is required`)
}
```

- The compiler trusts the body. A wrong check gives a wrong type, so test the function.
- Write it as a `function` declaration. An arrow function in a `const` needs an explicit type annotation on the `const`, or the call is an error (TS2775).

Reference: [Assertion functions](https://www.typescriptlang.org/docs/handbook/2/narrowing.html#assertion-functions)
