---
title: Use const Assertions for Literal Types
impact: MEDIUM-HIGH
impactDescription: keeps literal and tuple types that inference would widen
tags: safety, as-const, literal-types, tuples, readonly
---

## Use const Assertions for Literal Types

TypeScript widens the properties of an object literal to `string` and `number`, and an array literal in a variable to `T[]`. `as const` keeps the literal types, makes arrays into tuples, and marks everything `readonly` for the type checker. It does not freeze the value at runtime.

**Incorrect (the values widen, so they no longer fit):**

```typescript
declare function request(method: 'GET' | 'POST', url: string): void
declare function moveTo(point: readonly [number, number]): void

const endpoint = { method: 'GET', url: '/api/orders' }
request(endpoint.method, endpoint.url) // error: string is not 'GET' | 'POST'

const origin = [0, 0]
moveTo(origin) // error: number[] is not [number, number]
```

**Correct (literal and tuple types are kept):**

```typescript
declare function request(method: 'GET' | 'POST', url: string): void
declare function moveTo(point: readonly [number, number]): void

const endpoint = { method: 'GET', url: '/api/orders' } as const
request(endpoint.method, endpoint.url)

const origin = [0, 0] as const
moveTo(origin)
```

**Derive a union from one list of values:**

```typescript
const ORDER_STATUSES = ['pending', 'shipped', 'cancelled'] as const

type OrderStatus = (typeof ORDER_STATUSES)[number] // 'pending' | 'shipped' | 'cancelled'
```

An argument written directly in the call needs no assertion: `moveTo([0, 0])` compiles, because the parameter type guides the inference. Declare such parameters `readonly`, so that they accept constants.

Reference: [const assertions](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-4.html#const-assertions)
