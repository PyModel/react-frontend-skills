---
title: Configure Fetch Cache Options Explicitly
impact: HIGH
impactDescription: prevents data frozen at build time and accidental origin traffic
tags: cache, fetch, revalidate, data-fetching
---

## Configure Fetch Cache Options Explicitly

A server `fetch()` without cache options never enters the persistent cache. Without Cache Components, what the user sees then depends on the route: if nothing reads request data, `next build` prerenders the page and the response stays frozen until the next deploy; if the route calls `cookies()`, `headers()` or `connection()`, every request hits the origin. State the policy instead.

**Incorrect (frozen at build time on a static route):**

```typescript
// app/products/page.tsx
export default async function ProductsPage() {
  const response = await fetch('https://api.example.com/products')
  const products: Product[] = await response.json()
  return <ProductList products={products} />
}
```

**Correct (policies match each data contract):**

```typescript
// Reusable data with a bounded freshness window
export const getProducts = () =>
  fetch('https://api.example.com/products', { next: { revalidate: 300 } })

// Reusable data invalidated on demand
export const getPosts = () =>
  fetch('https://api.example.com/posts', { cache: 'force-cache', next: { tags: ['posts'] } })

// Reusable data that changes only with a deploy
export const getCountries = () =>
  fetch('https://api.example.com/countries', { cache: 'force-cache' })

// Per-user or real-time data
export const getOrders = (token: string) =>
  fetch('https://api.example.com/orders', {
    cache: 'no-store',
    headers: { authorization: `Bearer ${token}` },
  })
```

Do not combine `cache: 'no-store'` with `next.revalidate`: both are ignored.

With Cache Components, an uncached `fetch` outside `<Suspense>` fails the build, so stale-by-accident pages cannot ship. Prefer `'use cache'` there (see [cache-use-cache-directive](cache-use-cache-directive.md)).

The persistent cache is separate from request memoization: identical GET fetches in one render pass run once, whatever their cache options (see [cache-react-cache](cache-react-cache.md)).

Reference: [Next.js fetch API](https://nextjs.org/docs/app/api-reference/functions/fetch)
