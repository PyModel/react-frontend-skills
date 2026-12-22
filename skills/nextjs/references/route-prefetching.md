---
title: Configure Link Prefetching Appropriately
impact: MEDIUM-HIGH
impactDescription: prefetches what the user is likely to open and skips the rest
tags: route, prefetching, link, navigation
---

## Configure Link Prefetching Appropriately

In production, `<Link>` prefetches its route when it enters the viewport. Keep the default for normal navigation, turn it off for links that are visible on every page but rarely followed, and use `<a>` for URLs that are not pages, such as a file. Put an action such as logout in a form, never behind a link.

**Incorrect (the prefetch runs the logout handler, and footer links prefetch on every page):**

```tsx
export function Navigation() {
  return (
    <nav>
      <Link href="/products">Products</Link>
      <Link href="/terms">Terms</Link>
      <Link href="/api/logout">Log out</Link>
    </nav>
  )
}
```

**Correct (default, disabled, plain anchor, and a Server Action for logout):**

```tsx
export function Navigation() {
  return (
    <nav>
      <Link href="/products">Products</Link>
      <Link href="/terms" prefetch={false}>Terms</Link>
      <a href="/price-list.pdf">Price list</a>
      <form action={logout}>
        <button>Log out</button>
      </form>
    </nav>
  )
}
```

**Prefetch more on intent.** Keep a real `<Link>`, so keyboard use and opening in a new tab still work. A `<div>` with `router.push` loses both.

```tsx
'use client'

import Link from 'next/link'
import { useState } from 'react'

export function ProductLink({ product }: { product: Product }) {
  const [intent, setIntent] = useState(false)

  return (
    <Link
      href={`/product/${product.id}`}
      prefetch={intent ? true : 'auto'}
      onMouseEnter={() => setIntent(true)}
      onFocus={() => setIntent(true)}
    >
      {product.name}
    </Link>
  )
}
```

**What one prefetch loads:**

- With `partialPrefetching: true` (recommended): one App Shell per route, shared by all links to it. `prefetch={true}` adds the cached content of that URL. See [route-partial-prefetching](route-partial-prefetching.md).
- Without it: a static route in full, and a dynamic route down to its nearest `loading.tsx`, or not at all without one. `prefetch={true}` loads the full route.

Reference: [Prefetching](https://nextjs.org/docs/app/guides/prefetching)
