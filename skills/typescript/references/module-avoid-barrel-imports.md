---
title: Avoid Barrel File Imports
impact: HIGH
impactDescription: loads one module instead of every module that the index re-exports
tags: module, barrel, imports, tree-shaking, bundling
---

## Avoid Barrel File Imports

An import from an `index.ts` that re-exports everything makes the dev server, the test runner and the bundler load and transform every module behind it. A production build can drop unused exports, but it must keep a module that does work at the top level. Import from the file that defines the name.

**Incorrect (one function loads the whole folder):**

```typescript
// utils/index.ts re-exports ./date, ./string and ./crypto
// crypto.ts builds a lookup table when it is loaded
import { formatDate } from '@/utils'
```

**Correct (loads only the date module):**

```typescript
import { formatDate } from '@/utils/date'
```

A small index that is the deliberate public API of a feature is fine (see the `feature-arch` skill). The problem is an index that re-exports a whole folder or package.

**Third-party packages:** import from the documented entry, not from private `dist` paths. For a package with a large barrel, check these in order:

1. The package documents subpath exports: `import debounce from 'lodash/debounce'`
2. Next.js already rewrites the import: `lucide-react`, `date-fns`, `lodash-es`, `@mui/material` and others are optimized by default
3. Turbopack, the default bundler of Next.js, drops unused modules without side effects by itself. Add another package only when its modules run code at load time, or when you build with webpack:

```typescript
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    optimizePackageImports: ['@acme/ui'],
  },
}

export default nextConfig
```

Mark a package that you publish with `"sideEffects": false` when no module does work at load time, so that bundlers can skip its unused modules.

Reference: [Next.js optimizePackageImports](https://nextjs.org/docs/app/api-reference/config/next-config-js/optimizePackageImports) · [How we optimized package imports in Next.js](https://vercel.com/blog/how-we-optimized-package-imports-in-next-js)
