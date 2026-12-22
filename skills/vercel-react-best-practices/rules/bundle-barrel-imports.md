---
title: Avoid Barrel File Imports
impact: MEDIUM
impactDescription: the dev server, tests and unbundled server code load only the modules they use
tags: bundle, imports, tree-shaking, barrel-files, performance
---

## Avoid Barrel File Imports

A **barrel file** is an entry point that re-exports many modules, such as an `index.ts` with `export * from './module'`. Code that runs unbundled (tests, scripts, packages in `serverExternalPackages`) loads every module behind it, and a bundler must analyze them all. Some icon and component libraries have [up to 10,000 re-exports](https://vercel.com/blog/how-we-optimized-package-imports-in-next-js) in their entry file.

A production bundle drops unused exports from both forms. It keeps a module that does work at the top level, also when nobody uses its exports.

**Incorrect (loads every component to use two of them):**

```tsx
import { Button, TextField } from '@/components' // index.ts with export * for each file
```

**Correct (loads only what you use):**

```tsx
import { Button } from '@/components/button'
import { TextField } from '@/components/text-field'
```

**Packages:** import by name from the documented entry. In Next.js, Turbopack optimizes these imports without configuration. Add a package to `optimizePackageImports` only when you build with `--webpack`, or when `next dev` still loads all of it:

```js
// next.config.js - lucide-react, @mui/material, date-fns and others are already in the default list
module.exports = {
  experimental: {
    optimizePackageImports: ['@acme/ui']
  }
}
```

If another dev server or a test runner is slow, use a subpath that the package lists in `exports` with types:

```tsx
import Button from '@mui/material/Button'
import Check from 'lucide-react/icons/check'
```

Reference: [Next.js local development](https://nextjs.org/docs/app/guides/local-development), [optimizePackageImports](https://nextjs.org/docs/app/api-reference/config/next-config-js/optimizePackageImports)
