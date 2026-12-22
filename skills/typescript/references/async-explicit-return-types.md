---
title: Annotate Public Async Function Contracts
impact: MEDIUM-HIGH
impactDescription: stops the any from response.json() at the function boundary
tags: async, return-types, promise, any, api-boundary
---

## Annotate Public Async Function Contracts

`response.json()` returns `Promise<any>`, and `any` absorbs every other type: a function that returns `null` or `response.json()` has the inferred type `Promise<any>`. Give exported async functions an explicit `Promise<...>` type, and parse the body before you return it. Leave small local functions to inference.

**Incorrect (inferred as `Promise<any>`, the `null` case disappears):**

```typescript
async function fetchUserOrders(userId: string) {
  const response = await fetch(`/api/users/${userId}/orders`)
  if (!response.ok) return null
  return response.json()
}

const orders = await fetchUserOrders('123')
orders.map((order) => order.id) // no type error, throws when orders is null
```

**Correct (explicit contract, validated body):**

```typescript
async function fetchUserOrders(userId: string): Promise<Order[] | null> {
  const response = await fetch(`/api/users/${userId}/orders`)
  if (!response.ok) return null

  const body: unknown = await response.json()
  return parseOrders(body)
}

const orders = await fetchUserOrders('123')
orders?.map((order) => order.id)
```

The annotation alone checks nothing at runtime: `return response.json()` also satisfies `Promise<Order[]>`. The `unknown` variable makes the compiler require the parse step.

**When callers must handle the failure,** return it as a value:

```typescript
type Result<T> = { ok: true; value: T } | { ok: false; error: Error }

async function loadOrders(userId: string): Promise<Result<Order[]>> {
  try {
    const response = await fetch(`/api/users/${userId}/orders`)
    if (!response.ok) return { ok: false, error: new Error(`HTTP ${response.status}`) }
    return { ok: true, value: parseOrders(await response.json()) }
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error : new Error(String(error)) }
  }
}
```

Reference: [TypeScript Performance Wiki](https://github.com/microsoft/TypeScript/wiki/Performance#using-type-annotations) · [typescript-eslint no-unsafe-return](https://typescript-eslint.io/rules/no-unsafe-return/)
