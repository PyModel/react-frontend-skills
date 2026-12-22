---
title: Prohibit Cross-Feature Imports
impact: HIGH
impactDescription: a change in one feature cannot break another one
tags: import, cross-feature, coupling, composition
---

## Prohibit Cross-Feature Imports

A feature does not import another feature, not even its hooks, store or types. The page in the app layer imports both and connects them with props and slots.

**Incorrect (checkout cannot work or be tested without three other features):**

```typescript
// src/features/checkout/components/checkout-summary.tsx
import { useCart } from '@/features/cart'
import { ProductCard } from '@/features/product'
import { UserAddress } from '@/features/user'
```

**Correct (checkout declares what it needs):**

```typescript
// src/features/checkout/components/checkout-summary.tsx
interface CheckoutSummaryProps<Item extends { id: string }> {
  items: Item[]
  renderItem: (item: Item) => ReactNode
  address: ReactNode
}

export function CheckoutSummary<Item extends { id: string }>({ items, renderItem, address }: CheckoutSummaryProps<Item>) {
  return (
    <section>
      <ul>
        {items.map((item) => (
          <li key={item.id}>{renderItem(item)}</li>
        ))}
      </ul>
      {address}
    </section>
  )
}
```

```typescript
// src/app/pages/checkout-page.tsx imports all of them and connects them
export function CheckoutPage() {
  const { items } = useCart()

  return (
    <CheckoutSummary
      items={items}
      renderItem={(item) => <ProductCard product={item.product} />}
      address={<UserAddress />}
    />
  )
}
```

`import-unidirectional-flow` has the ESLint configuration. If two features always change together and need each other everywhere, make them one feature.

Reference: [Bulletproof React - project structure](https://github.com/alan2207/bulletproof-react/blob/master/docs/project-structure.md) · [FSD import rule on layers](https://feature-sliced.design/docs/reference/layers#import-rule-on-layers)
