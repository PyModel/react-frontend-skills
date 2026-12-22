---
title: Use 'use cache' with Cache Components
impact: CRITICAL
impactDescription: opts stable work into the Next.js 16 Cache Components model
tags: cache, use-cache, directive, data-fetching, cache-components
---

## Use 'use cache' with Cache Components

The `'use cache'` directive is part of Next.js 16 Cache Components. Enable the model with top-level `cacheComponents: true`, then place the directive at file, component, or function scope for work whose inputs and outputs are serializable and safe to reuse. Cached functions and components must be async.

**Incorrect (reading request-time data inside a cached scope):**

```typescript
import { cookies } from 'next/headers'

export async function getDashboard() {
  'use cache'
  const userId = (await cookies()).get('userId')?.value
  return getDashboardForUser(userId)
}
```

Request-time APIs throw inside a cached scope, also when a helper calls them. On a dynamically rendered route this can pass `next build` and fail at runtime. In addition, caching personalized output under shared arguments can leak data.

**Correct (enable Cache Components and cache stable inputs):**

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
// lib/data.ts
import { cacheLife, cacheTag } from 'next/cache'

export async function getProducts() {
  'use cache'
  cacheLife('hours')
  cacheTag('products')

  const response = await fetch('https://api.store.com/products')
  if (!response.ok) throw new Error('Failed to load products')
  return response.json()
}
```

Call `cacheLife()` in every cached scope so its lifetime is visible; without it the `default` profile applies (revalidate after 15 minutes, never expire). Tags allow invalidation on demand.

Do not read request-time values such as `cookies()`, `headers()`, or `searchParams` inside a cached scope. Read them outside and pass only the minimal serializable value as an argument. Do not cache personalized data under shared arguments.

`'use cache'` requires `cacheComponents: true` in `next.config.ts`; without it, use `fetch` cache options.

### Remote entries that survive a redeploy (16.5)

`'use cache: remote'` stores entries in a shared remote cache (configured through `cacheHandlers`; hosting providers typically supply one) instead of in memory. In Turbopack production builds, its keys no longer include the deployment: besides the arguments, they come from the function, the code it depends on, the environment values it reads and the Next.js version. A redeploy that leaves those unchanged reuses the previous deployment's entries. Entries still expire and revalidate as usual. When Turbopack cannot tell which environment values a function reads, the key includes the build ID, and every deploy recomputes the entries.

**Incorrect (dynamic `process.env` access, cache resets on every deploy):**

```typescript
export async function getProduct(id: string, region: 'EU' | 'US') {
  'use cache: remote'
  const baseUrl = process.env[`CATALOG_API_URL_${region}`]
  const res = await fetch(`${baseUrl}/products/${id}`)
  return res.json()
}
```

**Correct (static `process.env.NAME` read, entries carry over):**

```typescript
export async function getProduct(id: string, region: 'EU' | 'US') {
  'use cache: remote'
  cacheLife('days')
  const baseUrl =
    region === 'EU' ? process.env.CATALOG_API_URL_EU : process.env.CATALOG_API_URL_US
  const res = await fetch(`${baseUrl}/products/${id}`)
  if (!res.ok) throw new Error('Failed to load product') // do not cache an error page
  return res.json()
}
```

Passing `process.env` to a helper, such as `parseConfig(process.env)`, falls back the same way. Reuse across deployments applies only to Turbopack production builds; `next dev` and webpack builds ignore it.

Reference: [`use cache`](https://nextjs.org/docs/app/api-reference/directives/use-cache) · [`use cache: remote`](https://nextjs.org/docs/app/api-reference/directives/use-cache-remote) · [Next.js 16.5](https://nextjs.org/blog/next-16-5#cross-deployment-caching)
