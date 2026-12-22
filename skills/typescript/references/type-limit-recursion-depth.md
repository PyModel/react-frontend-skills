---
title: Make Recursive Conditional Types Tail-Recursive
impact: MEDIUM
impactDescription: a tail call recurses to 1000 levels, a nested call stops at about 50
tags: type, recursion, conditional-types, depth, tail-recursion
---

## Make Recursive Conditional Types Tail-Recursive

A recursive conditional type that puts the recursive call inside a tuple or template must hold every level open, and the compiler stops with "excessively deep" or "infinitely circular" after about 50 levels. Pass the result in an accumulator parameter, so that each branch is the recursive call itself; the limit is then 1000.

**Incorrect (recursive call nested in a tuple, fails at 50 characters):**

```typescript
type Chars<S extends string> =
  S extends `${infer First}${infer Rest}` ? [First, ...Chars<Rest>] : []

type Slug = Chars<'a-slug-that-is-a-little-longer-than-fifty-characters'>
```

**Correct (accumulator, the branch is the recursive call):**

```typescript
type Chars<S extends string, Acc extends string[] = []> =
  S extends `${infer First}${infer Rest}` ? Chars<Rest, [...Acc, First]> : Acc

type Slug = Chars<'a-slug-that-is-a-little-longer-than-fifty-characters'>
```

**Recursive object types need no depth counter.** The compiler expands their properties only on demand:

```typescript
type Json = string | number | boolean | null | Json[] | { [key: string]: Json }

type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K]
}
```

If a type needs more than 1000 levels, compute the value at runtime and validate it.

Reference: [Tail-recursion elimination on conditional types](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-5.html#tail-recursion-elimination-on-conditional-types) · [Recursive type aliases](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-7.html#more-recursive-type-aliases)
