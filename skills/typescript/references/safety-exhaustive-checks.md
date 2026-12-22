---
title: Use Exhaustive Checks for Union Types
impact: HIGH
impactDescription: a new union member becomes a compile error at every place that must handle it
tags: safety, exhaustive, never, switch, discriminated-unions
---

## Use Exhaustive Checks for Union Types

When a union gets a new member, every `switch` over it should fail to compile until it handles the member. Under `strict`, TypeScript reports a missing case only when the code needs a value: a declared return type without `undefined`, or a variable that stays unassigned. A `switch` that performs side effects, or a function with an inferred return type, falls through in silence.

**Incorrect (compiles, and a cancelled order is ignored at runtime):**

```typescript
type OrderEvent = { type: 'paid'; amount: number } | { type: 'shipped' } | { type: 'cancelled' }

function applyEvent(event: OrderEvent): void {
  switch (event.type) {
    case 'paid':
      recordPayment(event.amount)
      break
    case 'shipped':
      notifyCustomer('Your order is on the way')
      break
  }
}
```

**Correct (`never` in the default branch rejects the missing case):**

```typescript
type OrderEvent = { type: 'paid'; amount: number } | { type: 'shipped' } | { type: 'cancelled' }

function assertNever(value: never): never {
  throw new Error(`Unhandled value: ${JSON.stringify(value)}`)
}

function applyEvent(event: OrderEvent): void {
  switch (event.type) {
    case 'paid':
      recordPayment(event.amount)
      break
    case 'shipped':
      notifyCustomer('Your order is on the way')
      break
    case 'cancelled':
      notifyCustomer('Your order was cancelled')
      break
    default:
      assertNever(event) // compile error when a case is missing
  }
}
```

The `throw` also covers values that the types do not know, for example from a newer server.

**For a value per member,** a `Record` is shorter and equally strict:

```typescript
type OrderStatus = 'pending' | 'shipped' | 'cancelled'

const statusLabels: Record<OrderStatus, string> = {
  pending: 'Order received',
  shipped: 'On the way',
  cancelled: 'Cancelled',
}
```

Reference: [Exhaustiveness checking](https://www.typescriptlang.org/docs/handbook/2/narrowing.html#exhaustiveness-checking) · [switch-exhaustiveness-check](https://typescript-eslint.io/rules/switch-exhaustiveness-check/)
