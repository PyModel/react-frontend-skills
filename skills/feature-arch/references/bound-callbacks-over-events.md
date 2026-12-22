---
title: Connect Features with Callbacks, Not a Global Event Bus
impact: MEDIUM-HIGH
impactDescription: the reaction always runs, and you can find it with "go to definition"
tags: bound, events, callbacks, communication, decoupling
---

## Connect Features with Callbacks, Not a Global Event Bus

When something in one feature must cause something in another, give the first feature a callback prop. The page passes a function that calls the second feature. An event bus removes the import too, but an event reaches only subscribers that are mounted at that moment, and nobody can see from the code who listens.

**Incorrect (the cart is cleared only if a component with this hook is on the page):**

```typescript
// src/features/checkout/hooks/use-checkout.ts
export async function placeOrder(values: CheckoutValues) {
  const order = await submitOrder(values)
  eventBus.emit('order:completed', { orderId: order.id })
}

// src/features/cart/hooks/use-cart-sync.ts
export function useCartSync() {
  useEffect(() => eventBus.on('order:completed', clearCart), [])
}
```

**Correct (the page says what happens after an order):**

```typescript
// src/features/checkout/components/checkout-form.tsx
interface CheckoutFormProps {
  items: CheckoutItem[]
  onOrderPlaced: (order: { id: string }) => void
}

export function CheckoutForm({ items, onOrderPlaced }: CheckoutFormProps) {
  const [, placeOrder, isPending] = useActionState(async (_: null, formData: FormData) => {
    const order = await submitOrder({ items, email: String(formData.get('email')) })
    onOrderPlaced(order)
    return null
  }, null)

  return (
    <form action={placeOrder}>
      <label>
        Email <input name="email" type="email" autoComplete="email" required />
      </label>
      <button disabled={isPending}>Place order</button>
    </form>
  )
}
```

```typescript
// src/app/pages/checkout-page.tsx
export function CheckoutPage() {
  const { items, clearCart } = useCart()
  const navigate = useNavigate()

  return (
    <CheckoutForm
      items={items}
      onOrderPlaced={(order) => {
        clearCart()
        navigate(`/orders/${order.id}`)
      }}
    />
  )
}
```

- If the reaction is only new server data, invalidate the query. Then neither feature has to know the other.
- Events are correct for sources outside React, such as a WebSocket. Subscribe once in the app layer.

Reference: [React - passing event handlers as props](https://react.dev/learn/responding-to-events#passing-event-handlers-as-props)
