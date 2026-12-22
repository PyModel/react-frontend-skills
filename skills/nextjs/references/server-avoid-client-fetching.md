---
title: Avoid Client-Side Data Fetching for Initial Data
impact: MEDIUM-HIGH
impactDescription: sends data with the HTML instead of fetching after hydration
tags: server, data-fetching, seo, waterfalls
---

## Avoid Client-Side Data Fetching for Initial Data

Fetch initial page data in Server Components, not with `useEffect` or client-side libraries. A client fetch starts only after the JavaScript has loaded and hydrated, and the HTML holds nothing but the skeleton.

**Incorrect (waterfall: HTML, JavaScript, hydration, then the request):**

```typescript
'use client'

import { useState, useEffect } from 'react'

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/products')
      .then(res => res.json())
      .then(data => {
        setProducts(data)
        setLoading(false)
      })
  }, [])

  if (loading) return <Skeleton />
  return <ProductList products={products} />
}
// Crawlers that do not run JavaScript see only the skeleton
```

**Correct (Server Component fetch):**

```typescript
// app/products/page.tsx
import { Suspense } from 'react'

export default function ProductsPage() {
  return (
    <Suspense fallback={<Skeleton />}>
      <Products />
    </Suspense>
  )
}

async function Products() {
  const products = await getProducts()
  return <ProductList products={products} />
}
// The request starts on the server, and the list streams into the same response
```

**When to use client-side fetching:**
- User-initiated actions (load more, search)
- Real-time updates (polling, WebSocket)
- After-interaction data (comments on expand)

**For those cases use a client cache such as SWR or TanStack Query, not `useEffect`:**

```typescript
'use client'

import useSWR from 'swr'

export function SearchResults({ query }: { query: string }) {
  const { data = [], error, isLoading } = useSWR(
    query ? `/api/search?q=${encodeURIComponent(query)}` : null,
    fetchResults
  )
  if (error) return <p role="alert">Search failed. Try again.</p>
  if (isLoading) return <Skeleton />
  return <ProductList products={data} />
}
```

Reference: [Client-side data fetching](https://nextjs.org/docs/app/guides/client-side-data-fetching)
