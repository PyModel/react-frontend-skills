---
title: Avoid Barrel File Imports in App Router
impact: MEDIUM
impactDescription: compiles one module instead of every re-export, and keeps side effects out of the bundle
tags: build, imports, barrel-files, tree-shaking
---

## Avoid Barrel File Imports in App Router

A barrel file (an `index.ts` of re-exports) makes the compiler parse every module behind it to look for side effects, which slows `next dev` and builds. A production build drops unused modules that have no side effects, but a module with a top-level side effect stays in the bundle even when nothing uses it. Import from the source file instead.

**Incorrect (compiles every module behind the barrel):**

```typescript
// lib/utils/index.ts (barrel file)
export * from './formatDate'
export * from './formatCurrency'
export * from './validateEmail'
// ... 50 more exports

// app/dashboard/page.tsx
import { formatDate } from '@/lib/utils'
```

**Correct (direct import):**

```typescript
// app/dashboard/page.tsx
import { formatDate } from '@/lib/utils/formatDate'
// Compiles only the formatDate module
```

A path alias keeps direct imports short:

```json
{
  "compilerOptions": {
    "paths": {
      "@/utils/*": ["./lib/utils/*"]
    }
  }
}
```

A small index that is the deliberate public API of a feature is fine: it lists named exports and does not re-export a whole folder. For a third-party package that only offers a barrel, see [build-optimize-package-imports](build-optimize-package-imports.md).

Reference: [Local development: barrel files](https://nextjs.org/docs/app/guides/local-development#barrel-files)
