---
title: Minimize Server/Client Boundary Crossings
impact: CRITICAL
impactDescription: reduces serialization overhead, smaller bundles
tags: rsc, server-components, boundary, optimization
---

## Minimize Server/Client Boundary Crossings

Every module below a `'use client'` directive ships to the browser, and every prop that crosses the boundary is serialized into the response. Push boundaries as low as possible in the component tree.

**Incorrect (boundary too high, serializes too much):**

```typescript
// components/ProductPage.tsx
'use client'  // Entire page is client-rendered

export function ProductPage({ product, reviews, related }) {
  const [quantity, setQuantity] = useState('1')

  return (
    <div>
      <h1>{product.name}</h1>
      <p>{product.description}</p>
      <ReviewsList reviews={reviews} />       {/* Static content */}
      <RelatedProducts products={related} />  {/* Static content */}

      {/* Only this needs client */}
      <input type="number" value={quantity} onChange={e => setQuantity(e.target.value)} />
    </div>
  )
}
// All product data is serialized, and every component here ships to the browser
```

**Correct (boundary pushed to leaf):**

```typescript
// components/ProductPage.tsx (Server Component)
type Props = { product: Product; reviews: Review[]; related: Product[] }

export function ProductPage({ product, reviews, related }: Props) {
  return (
    <div>
      <h1>{product.name}</h1>
      <p>{product.description}</p>
      <ReviewsList reviews={reviews} />
      <RelatedProducts products={related} />

      <QuantitySelector productId={product.id} />
    </div>
  )
}

// components/QuantitySelector.tsx
'use client'

export function QuantitySelector({ productId }: { productId: string }) {
  // Keep the text: Number('') is 0 and Number('1a') is NaN
  const [quantity, setQuantity] = useState('1')
  return <input aria-label="Quantity" name={productId} type="number" min={1} value={quantity} onChange={e => setQuantity(e.target.value)} />
}
// Only productId crosses boundary - minimal serialization
```

**Rule of thumb:** Only the interactive "islands" need `'use client'`.
