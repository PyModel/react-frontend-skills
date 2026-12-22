---
title: Configure Turbopack at the Top Level
impact: MEDIUM
impactDescription: keeps custom bundler behavior working in the default Turbopack build
tags: build, turbopack, caching, development
---

## Configure Turbopack at the Top Level

Next.js 16 uses Turbopack by default for both `next dev` and `next build`. Turbopack filesystem caching is also enabled by default for development and production builds. Do not add an opt-in flag merely to obtain the default behavior.

Configure Turbopack through the top-level `turbopack` key. `persistentCaching` is not a Next.js option: the filesystem cache is on by default, and the supported overrides are `experimental.turbopackFileSystemCacheForDev` and `experimental.turbopackFileSystemCacheForBuild`.

**Correct (only configure supported custom behavior):**

```typescript
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      '*.svg': {
        loaders: ['@svgr/webpack'],
        as: '*.js',
      },
    },
  },
}

export default nextConfig
```

```bash
# Turbopack is the default in Next.js 16.
next dev
next build

# Use Webpack only when an unresolved compatibility requirement demands it.
next build --webpack
```

A `webpack` function makes the default `next build` fail when the config has no `turbopack` key. Once a `turbopack` key exists, the build passes and ignores the `webpack` function without an error. Move the customization into `turbopack` options and delete the function, or choose `--webpack` explicitly.

The filesystem cache is local build output and must remain uncommitted. In Next.js 16.3+, both caches default to `true`. Set the documented experimental keys only to override those defaults for a demonstrated environment-specific reason:

```typescript
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    turbopackFileSystemCacheForDev: false,
    turbopackFileSystemCacheForBuild: false,
  },
}

export default nextConfig
```

In Next.js 16.5, Turbopack garbage collection is also on by default (`experimental.turbopackGc` defaults to `true`), and removes unreachable work from memory and the filesystem cache. It works only while the filesystem cache is enabled. The same rule applies: leave it unset, and set `turbopackGc: false` only for a demonstrated reason.

References:
- [Turbopack in Next.js](https://nextjs.org/docs/app/api-reference/turbopack)
- [Turbopack filesystem cache](https://nextjs.org/docs/app/api-reference/config/next-config-js/turbopackFileSystemCache)
- [turbopackGc](https://nextjs.org/docs/app/api-reference/config/next-config-js/turbopackGc)
