---
title: Use Branded Types for Type-Safe IDs
impact: LOW
impactDescription: prevents mixing IDs and units that share a primitive type
tags: advanced, branded-types, nominal-typing, ids, units
---

## Use Branded Types for Type-Safe IDs

Type aliases of `string` are interchangeable, so an order ID fits where a user ID is expected. A brand adds a property that exists only in the type, and the compiler then rejects a plain string and any other brand.

**Incorrect (compiles, and loads the wrong record):**

```typescript
type UserId = string
type OrderId = string

declare function loadUser(id: UserId): Promise<User>

const orderId: OrderId = 'order-456'
loadUser(orderId)
```

**Correct (each ID has its own type):**

```typescript
declare const brand: unique symbol
type Brand<T, Name extends string> = T & { readonly [brand]: Name }

type UserId = Brand<string, 'UserId'>
type OrderId = Brand<string, 'OrderId'>

declare function loadUser(id: UserId): Promise<User>

// The only place with an assertion: validate, then brand
function toOrderId(value: string): OrderId {
  if (!value.startsWith('order-')) throw new Error(`Not an order ID: ${value}`)
  return value as OrderId
}

const orderId = toOrderId('order-456')
// @ts-expect-error an OrderId is not a UserId
loadUser(orderId)
```

Only the file that declares the `unique symbol` offers it in autocomplete. A string key such as `__brand` looks like a real property everywhere, although it does not exist at runtime.

**For units:**

```typescript
declare const brand: unique symbol
type Cents = number & { readonly [brand]: 'Cents' }

// 19.99 * 100 is 1998.9999999999998, so round
const toCents = (dollars: number) => Math.round(dollars * 100) as Cents
```

If the value comes from outside, let the parser add the brand: see `type-branded-types` in the `zod` skill.

Reference: [TypeScript Playground: Nominal Typing](https://www.typescriptlang.org/play/?#example/nominal-typing)
