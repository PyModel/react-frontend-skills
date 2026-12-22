---
title: Use Props as Feature Boundaries
impact: MEDIUM-HIGH
impactDescription: a feature can change its store without a change in the features that show its data
tags: fcomp, props, interface, boundary, store
---

## Use Props as Feature Boundaries

A component gets the data of another feature as props, in the shape that it needs. It does not read the other store. The page reads the store and converts the data.

**Incorrect (the summary knows how the cart stores its data):**

```typescript
// src/features/checkout/components/checkout-summary.tsx
import { useCartStore } from '@/features/cart'

export function CheckoutSummary() {
  const lines = useCartStore((state) => state.lines)
  const total = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0)
  return <p>Total: {formatCurrency(total)}</p>
}
```

**Correct (the summary knows only its props):**

```typescript
// src/features/checkout/components/checkout-summary.tsx
interface CheckoutSummaryProps {
  items: { id: string; name: string; quantity: number }[]
  total: number
}

export function CheckoutSummary({ items, total }: CheckoutSummaryProps) {
  return (
    <section>
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            {item.quantity} × {item.name}
          </li>
        ))}
      </ul>
      <p>Total: {formatCurrency(total)}</p>
    </section>
  )
}
```

```typescript
// src/app/pages/checkout-page.tsx
export function CheckoutPage() {
  const lines = useCartStore((state) => state.lines)
  const items = lines.map((line) => ({ id: line.product.id, name: line.product.name, quantity: line.quantity }))

  return <CheckoutSummary items={items} total={getCartTotal(lines)} />
}
```

The test of `CheckoutSummary` needs an array and a number, and no cart.

Reference: [FSD import rule on layers](https://feature-sliced.design/docs/reference/layers#import-rule-on-layers)
