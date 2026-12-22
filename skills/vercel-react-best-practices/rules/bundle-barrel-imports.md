---
title: Avoid Barrel File Imports
impact: CRITICAL
impactDescription: avoids loading thousands of unused modules
tags: bundle, imports, tree-shaking, barrel-files, performance
---

## Avoid Barrel File Imports

Import directly from source files instead of barrel files to avoid loading thousands of unused modules. **Barrel files** are entry points that re-export multiple modules (e.g., `index.js` that does `export * from './module'`).

Popular icon and component libraries can have **up to 10,000 re-exports** in their entry file. Vercel measured **200-800ms just to import** many popular React packages, which affects both development speed and production cold starts.

**Why tree-shaking doesn't help:** When a library is marked as external (not bundled), the bundler can't optimize it. If you bundle it to enable tree-shaking, builds become substantially slower analyzing the entire module graph.

**Incorrect (imports entire library):**

```tsx
import { Dialog, Tabs, Tooltip } from 'radix-ui'
// Loads every primitive to use three of them
```

**Correct - Next.js (recommended):**

```js
// next.config.js - add packages that are not optimized by default
module.exports = {
  experimental: {
    optimizePackageImports: ['radix-ui']
  }
}
```

```tsx
// Keep the standard imports - Next.js transforms them to direct imports
import { Dialog, Tabs, Tooltip } from 'radix-ui'
// Full TypeScript support, no manual path wrangling
```

Next.js already optimizes many libraries by default, such as `lucide-react`, `@mui/material`, `date-fns`, `lodash-es`, `recharts`, and `react-icons`. Do not list those ([full list](https://nextjs.org/docs/app/api-reference/config/next-config-js/optimizePackageImports)).

This is the recommended approach because it preserves TypeScript type safety and editor autocompletion while still eliminating the barrel import cost.

**Correct - Direct imports (non-Next.js projects):**

```tsx
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import Check from 'lucide-react/icons/check'
// Loads only what you use
```

> **TypeScript warning:** Use only subpaths that the package lists in `exports` with types. `lucide-react/icons/check` is typed; the older `lucide-react/dist/esm/icons/check` does not resolve.

Reference: [How we optimized package imports in Next.js](https://vercel.com/blog/how-we-optimized-package-imports-in-next-js)
