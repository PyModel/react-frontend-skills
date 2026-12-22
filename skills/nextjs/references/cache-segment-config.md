---
title: Match Route Configuration to the Active Cache Model
impact: MEDIUM-HIGH
impactDescription: avoids mixing incompatible Cache Components and segment options
tags: cache, segment-config, dynamic, revalidate, cache-components
---

## Match Route Configuration to the Active Cache Model

Next.js 16 is built around Cache Components (`cacheComponents: true`, the default in `create-next-app`). With it, `'use cache'` replaces the route segment exports that control caching and rendering. `maxDuration` and `ensureStatic` (see [route-ensure-static](route-ensure-static.md)) stay valid.

### Cache Components enabled

Use `'use cache'`, `cacheLife()`, `cacheTag()`, `<Suspense>`, and request-time APIs. Exporting `dynamic`, `revalidate`, `fetchCache`, `dynamicParams`, `runtime` or `experimental_ppr` from a page, layout, route or metadata image file is a build error when `cacheComponents` is enabled.

**Incorrect (segment exports under Cache Components):**

```typescript
// app/about/page.tsx
export const dynamic = 'force-static'
export const revalidate = 86400
```

**Correct (Cache Components model):**

```typescript
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true, // leaving it unset logs a warning
}

export default nextConfig
```

```typescript
// app/about/page.tsx
import { cacheLife } from 'next/cache'

export default async function AboutPage() {
  'use cache'
  cacheLife('days')

  const team = await getTeam()
  return <TeamSection team={team} />
}
```

**Current time and random values:** `new Date()`, `Date.now()` or `Math.random()` in a prerendered Server Component fails the build, and in a Client Component when no `<Suspense>` is above it. Decide what the value means: put it in a `'use cache'` function to share it, or call `await io()` first, below `<Suspense>`, to get a fresh value per request.

```tsx
import { io } from 'next/cache'

async function GeneratedAt() {
  await io() // excluded from the prerender
  return <time>{new Date().toISOString()}</time>
}
```

### Cache Components disabled

Route segment configuration applies. Use it only when the whole segment genuinely shares that rendering policy; prefer per-fetch controls for mixed data.

```typescript
export const dynamic = 'force-static'
export const revalidate = 86400

export default async function AboutPage() {
  const team = await getTeam()
  return <TeamSection team={team} />
}
```

For request-specific routes without Cache Components, use `dynamic = 'force-dynamic'` or explicit uncached fetches. `generateStaticParams()` controls which dynamic route parameters are generated; it is not itself a cache invalidation API.

Reference: [Next.js route segment config](https://nextjs.org/docs/app/api-reference/file-conventions/route-segment-config)
