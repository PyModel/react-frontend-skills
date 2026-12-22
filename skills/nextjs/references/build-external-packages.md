---
title: Configure Server External Packages for Node Dependencies
impact: MEDIUM
impactDescription: keeps packages that cannot be bundled working at runtime
tags: build, external-packages, node-modules, server
---

## Configure Server External Packages for Node Dependencies

Next.js bundles the packages that Server Components and Route Handlers import. A package that reads its own files through `__dirname`, loads a native addon or patches other modules can break once it is bundled. List it in `serverExternalPackages` to load it with Node.js `require` from `node_modules`.

Next.js already keeps a [default list](https://nextjs.org/docs/app/api-reference/config/next-config-js/serverExternalPackages) external, including `@prisma/client`, `argon2`, `bcrypt`, `better-sqlite3`, `canvas`, `mongoose`, `pg`, `pino`, `playwright`, `puppeteer` and `sharp`.

**Incorrect (listing packages that are already external):**

```typescript
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  serverExternalPackages: ['sharp', 'puppeteer', '@prisma/client'], // no-op
}

export default nextConfig
```

**Correct (add only a package that is not on the list and breaks when bundled):**

```typescript
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Reads its font files relative to __dirname: ENOENT when bundled
  serverExternalPackages: ['@acme/pdf-renderer'],
}

export default nextConfig
```

A package cannot be in both `serverExternalPackages` and `transpilePackages`; the build throws.

Reference: [serverExternalPackages](https://nextjs.org/docs/app/api-reference/config/next-config-js/serverExternalPackages)
