---
title: Use satisfies for Type Validation with Inference
impact: MEDIUM
impactDescription: checks the value against a type and keeps the exact inferred keys
tags: advanced, satisfies, inference, as-const, configuration
---

## Use satisfies for Type Validation with Inference

A type annotation replaces the inferred type with the annotated one. `satisfies` checks the value against the type and keeps what the compiler inferred, so known keys stay known and unknown keys are errors.

**Incorrect (the annotation forgets the keys):**

```typescript
type Palette = Record<string, readonly [number, number, number]>

const colors: Palette = {
  red: [255, 0, 0],
  green: [0, 255, 0],
}

const [r] = colors.pink // compiles under `strict`, throws at runtime
```

**Correct (values are checked, keys are kept):**

```typescript
type Palette = Record<string, readonly [number, number, number]>

const colors = {
  red: [255, 0, 0],
  green: [0, 255, 0],
} satisfies Palette

const [r] = colors.red
// @ts-expect-error 'pink' does not exist
colors.pink
```

**Add `as const` when you need literal values.** `satisfies` alone keeps the keys but widens a `string` property to `string`:

```typescript
interface NavItem { path: string; label: string }

const navigation = [
  { path: '/', label: 'Home' },
  { path: '/orders', label: 'Orders' },
] as const satisfies readonly NavItem[]

type NavPath = (typeof navigation)[number]['path'] // '/' | '/orders'
```

**Which one to use:**
- `const x: T = ...` when later code adds or replaces entries
- `satisfies T` for a constant whose keys matter
- `as const satisfies T` for a constant whose literal values matter too

Reference: [The satisfies operator](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html#the-satisfies-operator)
