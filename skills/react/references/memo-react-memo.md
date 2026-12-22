---
title: Use React.memo for Expensive Pure Components
impact: MEDIUM
impactDescription: skips re-render when props unchanged
tags: memo, react-memo, performance, pure
---

## Use React.memo for Expensive Pure Components

Wrap a component in `memo()` to skip its re-render when its props are the same. This helps when the component is slow to render and often gets the same props. React Compiler does this automatically; add `memo` by hand only where the compiler is off.

**Incorrect (re-renders on parent state change):**

```typescript
function ProductList({ products }: { products: Product[] }) {
  return products.map(product => (
    <ProductCard key={product.id} product={product} />
  ))
}

function ProductCard({ product }: { product: Product }) {
  // Expensive render with lots of calculations
  const rating = calculateRating(product.reviews)
  const availability = checkInventory(product.id)

  return (
    <div>
      <h3>{product.name}</h3>
      <Rating value={rating} />
      <Availability status={availability} />
    </div>
  )
}
// Every ProductCard re-renders whenever ProductList renders
```

**Correct (memoized component):**

```typescript
import { memo } from 'react'

const ProductCard = memo(function ProductCard({ product }: { product: Product }) {
  const rating = calculateRating(product.reviews)
  const availability = checkInventory(product.id)

  return (
    <div>
      <h3>{product.name}</h3>
      <Rating value={rating} />
      <Availability status={availability} />
    </div>
  )
})
// Re-renders only when product, its own state, or its context changes
```

**Custom comparison (rarely needed; compare every prop, including functions):**

```typescript
type CardProps = { product: Product; onClick: () => void }

const ProductCard = memo(
  function ProductCard({ product, onClick }: CardProps) {
    return <button onClick={onClick}>{product.name}</button>
  },
  (prev, next) =>
    prev.product.id === next.product.id &&
    prev.product.updatedAt === next.product.updatedAt &&
    prev.onClick === next.onClick  // Without this, the card keeps a stale handler
)
```

**Note:** Ensure props passed to memo'd components are stable (primitives, memoized objects/functions).
