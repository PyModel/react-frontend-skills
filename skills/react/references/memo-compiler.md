---
title: Leverage React Compiler for Automatic Memoization
impact: MEDIUM
impactDescription: automatic optimization, less manual code
tags: memo, compiler, automatic, optimization
---

## Leverage React Compiler for Automatic Memoization

React Compiler memoizes components, values, and functions at build time. It is a separate build step: installing React 19 does not enable it. Check the build config first. When the compiler is on, write new code without `useMemo`, `useCallback`, or `memo`.

**Incorrect (manual memoization that the compiler already does):**

```typescript
function ProductPage({ product }: { product: Product }) {
  const formattedPrice = useMemo(() =>
    formatCurrency(product.price),
    [product.price]
  )

  const handleAddToCart = useCallback(() => {
    addToCart(product.id)
  }, [product.id])

  const relatedProducts = useMemo(() =>
    products.filter(p => p.category === product.category),
    [products, product.category]
  )

  return (
    <div>
      <h1>{product.name}</h1>
      <p>{formattedPrice}</p>
      <AddButton onClick={handleAddToCart} />
      <RelatedList products={relatedProducts} />
    </div>
  )
}
// Lots of manual memoization boilerplate
```

**Correct (React Compiler handles memoization):**

```typescript
function ProductPage({ product }: { product: Product }) {
  // Compiler automatically memoizes these
  const formattedPrice = formatCurrency(product.price)

  function handleAddToCart() {
    addToCart(product.id)
  }

  const relatedProducts = products.filter(
    p => p.category === product.category
  )

  return (
    <div>
      <h1>{product.name}</h1>
      <p>{formattedPrice}</p>
      <AddButton onClick={handleAddToCart} />
      <RelatedList products={relatedProducts} />
    </div>
  )
}
// Cleaner code, compiler handles memoization
```

**Enabling React Compiler:**

```bash
npm install --save-dev babel-plugin-react-compiler
```

```typescript
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = { reactCompiler: true }
export default nextConfig
```

For Vite, pass `reactCompilerPreset()` from `@vitejs/plugin-react` to `@rolldown/plugin-babel`; `react()` alone does not run the compiler. In a plain Babel setup, `babel-plugin-react-compiler` must be the first plugin.

**Notes:**
- The compiler caches the result of a `.map()` as one value, not each row. Pass each row stable props (the item and a shared callback). With an inline arrow function per row, every row renders again.
- Keep `useMemo` or `useCallback` as an escape hatch when an effect depends on the value and must not re-run.
- In existing code, leave the current memoization in place or test before you remove it; removing it can change the compiled output.
- The compiler skips components that break the Rules of React. `eslint-plugin-react-hooks` reports them.

Reference: [React Compiler](https://react.dev/learn/react-compiler/introduction)
