---
title: Pass Server Components as Children to Client Components
impact: MEDIUM
impactDescription: keeps server content and its dependencies out of the client bundle
tags: client, children, composition, server-components
---

## Pass Server Components as Children to Client Components

A module that a Client Component imports becomes client code. To put server content inside an interactive wrapper, pass it as `children` from a Server Component.

**Incorrect (the import turns ProductDetails into client code):**

```tsx
'use client'

import { useState } from 'react'
import { ProductDetails } from './product-details'

export function ProductPanel({ product }: { product: Product }) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <button onClick={() => setIsOpen((open) => !open)}>Details</button>
      {isOpen && <ProductDetails product={product} />}
    </>
  )
}
```

**Correct (the wrapper receives rendered output):**

```tsx
// components/panel.tsx
'use client'

import { useState, type ReactNode } from 'react'

export function Panel({ label, children }: { label: string; children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <button aria-expanded={isOpen} onClick={() => setIsOpen((open) => !open)}>{label}</button>
      {isOpen && children}
    </>
  )
}

// app/product/[id]/product.tsx (Server Component)
export async function Product({ id }: { id: string }) {
  const product = await getProduct(id)

  return (
    <Panel label="Details">
      <ProductDetails product={product} />
    </Panel>
  )
}
```

The server renders `children` even while the panel is closed, and sends the output with the page. For expensive content that few users open, fetch it on demand or give it its own route (see [route-intercepting-routes](route-intercepting-routes.md)).

Reference: [Interleaving Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components#interleaving-server-and-client-components)
