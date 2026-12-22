---
title: Check Indexed Access With noUncheckedIndexedAccess
impact: HIGH
impactDescription: strict does not report a missing array element or record key
tags: safety, strict, strictNullChecks, noUncheckedIndexedAccess, undefined
---

## Check Indexed Access With noUncheckedIndexedAccess

`strict` is on by default in TypeScript 7 and includes `strictNullChecks`, so `Map.get()` and `Array.find()` return `T | undefined`. `strict` does not cover indexed access: `items[0]` and `byId[id]` have the type `T` although the element can be missing. Turn on `noUncheckedIndexedAccess` as well. `tsc --init` writes it, together with `exactOptionalPropertyTypes`.

**Incorrect (`strict` alone, throws for an empty list or an unknown id):**

```json
{
  "compilerOptions": { "strict": true }
}
```

```typescript
function firstItemPrice(order: Order): number {
  return order.items[0].price
}

function emailOf(users: Record<string, User>, id: string): string {
  return users[id].email
}
```

**Correct (the compiler asks for the missing case):**

```json
{
  "compilerOptions": { "strict": true, "noUncheckedIndexedAccess": true }
}
```

```typescript
function firstItemPrice(order: Order): number {
  return order.items[0]?.price ?? 0
}

function emailOf(users: Record<string, User>, id: string): string | undefined {
  return users[id]?.email
}
```

- Prefer `for...of`, `map` and `find` over index arithmetic: they need no check.
- Do not silence the error with `!`. If the value must exist, throw a clear error (see `safety-assertion-functions`).

Reference: [noUncheckedIndexedAccess](https://www.typescriptlang.org/tsconfig/#noUncheckedIndexedAccess) · [strictNullChecks](https://www.typescriptlang.org/tsconfig/#strictNullChecks)
