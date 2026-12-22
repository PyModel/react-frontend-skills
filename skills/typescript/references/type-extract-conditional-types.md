---
title: Extract Conditional Types to Named Aliases
impact: MEDIUM
impactDescription: an alias is instantiated once per type argument instead of once per property
tags: type, conditional-types, mapped-types, caching, performance
---

## Extract Conditional Types to Named Aliases

The compiler caches a type alias by its type arguments. A conditional written inline in a mapped type is evaluated again for every property; the same conditional in an alias is evaluated once for all `string` properties, once for all `number` properties, and so on. Named steps are also easier to read in errors.

**Incorrect (inline conditional, evaluated per property, and wrong for unions):**

```typescript
interface Account {
  name: string
  createdAt: Date
  deletedAt: Date | null
}

type Serialized<T> = {
  [K in keyof T]: T[K] extends Date
    ? string
    : T[K] extends Array<infer Item>
      ? Item extends object ? Serialized<Item>[] : T[K]
      : T[K] extends object ? Serialized<T[K]> : T[K]
}

// `T[K]` does not distribute: `Date | null` is not a Date, so it stays `Date | null`
type DeletedAt = Serialized<Account>['deletedAt']
const deletedAt: DeletedAt = '2026-01-01T00:00:00Z'
```

**Correct (named alias, cached and distributive):**

```typescript
interface Account {
  name: string
  createdAt: Date
  deletedAt: Date | null
}

// Test Date before object: a Date is also an object
type SerializedValue<T> = T extends Date
  ? string
  : T extends Array<infer Item>
    ? SerializedValue<Item>[]
    : T extends object
      ? Serialized<T>
      : T

type Serialized<T> = { [K in keyof T]: SerializedValue<T[K]> }

// `T` is a bare type parameter, so the conditional distributes: string | null
const deletedAt: Serialized<Account>['deletedAt'] = '2026-01-01T00:00:00Z'
```

**For return types:** name the conditional too, and use the built-in `Awaited`, `ReturnType`, `Extract` and `NonNullable` before you write your own:

```typescript
type ResponseData<T> = T extends { data: infer Data } ? Data : never

declare function unwrap<T>(response: T): ResponseData<T>
declare function settle<T>(value: T): Promise<Awaited<T>>
```

Reference: [TypeScript Performance Wiki](https://github.com/microsoft/TypeScript/wiki/Performance#naming-complex-types) · [Distributive conditional types](https://www.typescriptlang.org/docs/handbook/2/conditional-types.html#distributive-conditional-types)
