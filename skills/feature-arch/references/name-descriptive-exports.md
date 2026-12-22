---
title: Use Descriptive Export Names
impact: LOW
impactDescription: search and auto-import find the right component
tags: name, exports, descriptive, clarity
---

## Use Descriptive Export Names

A name must be clear without its import path. If two features export `Card`, auto-import offers both, and each file that uses both needs an alias.

**Incorrect (the same name in two features):**

```typescript
import { Card } from '@/features/user'
import { Card as ProductCard } from '@/features/product'
```

**Correct (the name contains the domain):**

```typescript
import { ProductCard } from '@/features/product'
import { UserCard } from '@/features/user'
```

| Export | Pattern | Example |
|---|---|---|
| Component | domain + thing | `UserProfile`, `CartSummary` |
| Hook | `use` + domain | `useUser`, `useCartLines` |
| Request | verb + domain | `getUser`, `submitOrder` |

- Use named exports. Each import then has the same name, and a rename in the editor changes all of them. Files that a framework reads, such as `page.tsx`, need a default export.
- Generic UI in `shared/` keeps its short name: `Button`, `Card`.

Reference: [Google TypeScript style guide - exports](https://google.github.io/styleguide/tsguide.html#exports)
