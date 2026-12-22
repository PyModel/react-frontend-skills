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

**Correct (add only a library that is not on the default list and is measurably slow):**

```typescript
// next.config.ts
const nextConfig = {
  experimental: {
    // Not on the default list, and dev startup was slower without it
    optimizePackageImports: ['@icon-library/core'],
  },
}
```

Check dev startup time or a bundle report before adding an entry, and remove it if neither improves. `next build --analyze` (Turbopack only) writes the report to `.next/diagnostics/analyze` from the production build itself, so it matches what ships without a second compile. The option lives under `experimental`.

Reference: [optimizePackageImports](https://nextjs.org/docs/app/api-reference/config/next-config-js/optimizePackageImports)
