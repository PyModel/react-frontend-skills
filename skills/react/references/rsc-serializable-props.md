---
title: Pass Only Serializable Props to Client Components
impact: HIGH
impactDescription: prevents serialization errors at the boundary
tags: rsc, serializable, props, boundary
---

## Pass Only Serializable Props to Client Components

React serializes the props that a Server Component passes to a Client Component. The format covers more than JSON: `Date`, `Map`, `Set`, and promises cross the boundary unchanged. Functions and class instances do not.

**Incorrect (non-serializable props):**

```typescript
// Server Component
export function ProductPage({ product }: { product: Product }) {
  function handleAddToCart() {  // Function - not serializable
    console.log('Added!')
  }

  return (
    <ProductCard
      product={product}
      onAdd={handleAddToCart}      // ❌ Function
      formatter={new Intl.NumberFormat()}  // ❌ Class instance
    />
  )
}
// Error: Functions cannot be passed directly to Client Components unless
// you explicitly expose it by marking it with "use server"
```

**Correct (serializable props only):**

```typescript
// Server Component
export function ProductPage({ product }: { product: Product }) {
  return (
    <ProductCard
      id={product.id}                // ✅ String
      name={product.name}
      price={product.price}          // ✅ Number
      stock={{ sku: product.sku, inStock: product.inStock }}  // ✅ Plain object
      createdAt={product.createdAt}  // ✅ Date arrives as a Date
    />
  )
}

// components/ProductCard.tsx
'use client'

type ProductCardProps = {
  id: string
  name: string
  price: number
  stock: { sku: string; inStock: boolean }
  createdAt: Date
}

export function ProductCard({ id, name, price, stock, createdAt }: ProductCardProps) {
  // Define event handlers in the Client Component
  return (
    <button onClick={() => addToCart(id)} disabled={!stock.inStock}>
      Add {name} - ${price} (since {createdAt.getUTCFullYear()})
    </button>
  )
}
```

**Serializable types:** primitives (including `undefined` and `bigint`), plain objects, arrays, `Map`, `Set`, `Date`, typed arrays, promises, JSX elements, and Server Functions.

Reference: [Serializable types](https://react.dev/reference/rsc/use-client#serializable-types)
