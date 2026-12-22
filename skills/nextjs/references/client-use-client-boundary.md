---
title: Minimize 'use client' Boundary Scope
impact: MEDIUM
impactDescription: only the interactive parts ship and hydrate JavaScript
tags: client, use-client, boundary, hydration
---

## Minimize 'use client' Boundary Scope

`'use client'` puts the file, everything it imports and every component it renders directly into the client bundle. Put it on the smallest interactive component, not on the page.

**Incorrect (static content and its imports ship as JavaScript):**

```tsx
'use client'

import { useState } from 'react'
import { Reviews } from './reviews'

export function ProductView({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState(1)

  return (
    <>
      <h1>{product.name}</h1>
      <p>{product.description}</p>
      <Reviews reviews={product.reviews} />

      {/* Only this needs the browser */}
      <input type="number" value={quantity} onChange={(e) => setQuantity(e.target.valueAsNumber)} />
      <button onClick={() => addToCart(product.id, quantity)}>Add to cart</button>
    </>
  )
}
```

**Correct (the interactive part is its own file):**

```tsx
// app/product/[id]/product-view.tsx (Server Component)
import { AddToCart } from './add-to-cart'
import { Reviews } from './reviews'

export function ProductView({ product }: { product: Product }) {
  return (
    <>
      <h1>{product.name}</h1>
      <p>{product.description}</p>
      <Reviews reviews={product.reviews} />
      <AddToCart productId={product.id} />
    </>
  )
}

// app/product/[id]/add-to-cart.tsx
'use client'

import { useState } from 'react'

export function AddToCart({ productId }: { productId: string }) {
  const [quantity, setQuantity] = useState(1)

  return (
    <>
      <label>
        Quantity
        <input
          type="number"
          min={1}
          value={quantity}
          onChange={(e) => setQuantity(Math.max(1, e.target.valueAsNumber || 1))} // NaN when empty
        />
      </label>
      <button onClick={() => addToCart(productId, quantity)}>Add to cart</button>
    </>
  )
}
```

Props that cross the boundary are serialized into the response. Pass `productId`, not the whole `product`.

When a Client Component must wrap static content, pass that content as `children` (see [client-children-pattern](client-children-pattern.md)).

Reference: [Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)
