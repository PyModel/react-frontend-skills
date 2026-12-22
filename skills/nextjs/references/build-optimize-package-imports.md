---
title: Configure optimizePackageImports for Large Libraries
impact: MEDIUM
impactDescription: loads only the used modules of a large package that is not optimized by default
tags: build, imports, tree-shaking, icons, turbopack
---

## Configure optimizePackageImports for Large Libraries

Some icon and component packages export hundreds of entry points. Next.js already optimizes a default list, including `lucide-react`, `@mui/material`, `@mui/icons-material`, `@heroicons/react/24/*` and `rxjs`, so adding them again changes nothing.

**Incorrect (configuring a library Next.js already optimizes):**

```typescript
// next.config.ts
const nextConfig = {
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
}

// components/Header.tsx
import { Menu, X, Search } from 'lucide-react'
// Already optimized: the extra entry is a no-op.
```

**Correct (add only a library that is not on the default list and leaves unused modules in the bundle):**

```typescript
// next.config.ts
const nextConfig = {
  experimental: {
    // Not on the default list, and the bundle report showed icons that no file uses
    optimizePackageImports: ['@icon-library/core'],
  },
}
```

Turbopack already drops unused modules that have no side effects. The option helps when modules run code at the top level, such as `export const Icon = createIcon(...)`, and the package does not declare `"sideEffects": false`. Do not list a package that relies on a side effect: it is dropped too. Compare `next build --analyze` reports (Turbopack only, in `.next/diagnostics/analyze`) before and after.

Reference: [optimizePackageImports](https://nextjs.org/docs/app/api-reference/config/next-config-js/optimizePackageImports)
