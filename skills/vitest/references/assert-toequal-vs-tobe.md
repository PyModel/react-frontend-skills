---
title: Choose toBe, toEqual or toStrictEqual
impact: LOW
impactDescription: toBe compares objects by reference, and toEqual ignores undefined properties
tags: assert, toBe, toEqual, toStrictEqual, toMatchObject, toBeCloseTo
---

## Choose toBe, toEqual or toStrictEqual

`toBe` uses `Object.is`. Two objects with the same content are not the same object. `toEqual` compares the content.

**Incorrect (fails, because the arrays are two objects):**

```typescript
import { expect, it } from 'vitest'

it('sorts the numbers', () => {
  expect([3, 1, 2].toSorted()).toBe([1, 2, 3])
})
```

**Correct (compare the content):**

```typescript
import { expect, it } from 'vitest'

it('sorts the numbers', () => {
  expect([3, 1, 2].toSorted()).toEqual([1, 2, 3])
})
```

| Compare | Matcher |
|---------|---------|
| Strings, integers, booleans, the same object | `toBe` |
| Decimal results (`0.1 + 0.2`) | `toBeCloseTo` |
| Objects and arrays | `toEqual` |
| Objects, where a key with `undefined` or another class matters | `toStrictEqual` |
| Some properties of an object | `toMatchObject` |

```typescript
expect({ a: 1 }).toEqual({ a: 1, b: undefined }) // passes
expect({ a: 1 }).not.toStrictEqual({ a: 1, b: undefined }) // passes
```

Reference: [toBe](https://vitest.dev/api/expect#tobe), [toStrictEqual](https://vitest.dev/api/expect#tostrictequal)
