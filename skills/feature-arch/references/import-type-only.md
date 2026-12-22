---
title: Do Not Share Feature Types Through Imports
impact: MEDIUM
impactDescription: a renamed field in one feature does not break the types of another
tags: import, types, typescript, structural-typing, boundaries
---

## Do Not Share Feature Types Through Imports

`import type` is erased at build time, so it creates no runtime dependency. It is still a dependency: when the cart changes its `CartItem`, checkout no longer compiles. Declare the shape that the feature needs. TypeScript accepts each object that has these fields.

**Incorrect (checkout depends on the model of the cart):**

```typescript
// src/features/checkout/types.ts
import type { CartItem } from '@/features/cart'

export interface CheckoutProps {
  items: CartItem[]
}
```

**Correct (only the fields that checkout reads):**

```typescript
// src/features/checkout/types.ts
export interface CheckoutItem {
  id: string
  name: string
  price: number
  quantity: number
}

export interface CheckoutProps {
  items: CheckoutItem[]
}
```

If the cart item has other names, map it in the page. That is the only place to change when one side changes.

**Where shared types belong:**
- Generated API types and ids: `shared/api/`. Both features can import them.
- Types of a feature that the page needs: export them from its index with `export type`.

For the `import type` syntax and `verbatimModuleSyntax`, see the `typescript` skill.

Reference: [TypeScript - structural typing](https://www.typescriptlang.org/docs/handbook/type-compatibility.html) · [FSD import rule on layers](https://feature-sliced.design/docs/reference/layers#import-rule-on-layers)
