---
title: Colocate Tests with Features
impact: MEDIUM
impactDescription: a test moves and is deleted together with its code
tags: test, colocation, organization, vitest
---

## Colocate Tests with Features

Put the test file next to the file that it tests. In a separate `tests/` tree, the paths must be kept equal by hand, and a missing test is not visible.

**Incorrect (a copy of the folder tree):**

```
src/features/cart/hooks/use-cart.ts
tests/features/cart/hooks/use-cart.test.ts
```

**Correct (next to the source):**

```
src/
├── app/pages/
│   ├── checkout-page.test.tsx    # Features together
│   └── checkout-page.tsx
└── features/cart/
    ├── hooks/
    │   ├── use-cart.test.ts
    │   └── use-cart.ts
    └── testing/
        └── create-cart-line.ts   # Test data for this feature
e2e/
└── checkout.spec.ts              # Playwright, the whole application
```

Vitest finds `*.test.ts` and `*.spec.ts` in all folders. Exclude the Playwright files:

```typescript
// vitest.config.ts
import { configDefaults, defineConfig } from 'vitest/config'

export default defineConfig({
  test: { exclude: [...configDefaults.exclude, 'e2e/**'] },
})
```

Reference: [Kent C. Dodds - colocation](https://kentcdodds.com/blog/colocation) · [Vitest - include](https://vitest.dev/config/include)
