---
title: Watch Specific Fields Instead of Entire Form
impact: HIGH
impactDescription: re-renders for the fields you use instead of for every field
tags: sub, useWatch, compute, specific-fields, re-renders
---

## Watch Specific Fields Instead of Entire Form

`watch()` and `useWatch({ control })` without a `name` subscribe to every field. Name the fields that you need, or derive the result with `compute`: the component then re-renders only when the result changes.

**Incorrect (typing the customer name re-renders the total):**

```tsx
function OrderTotal({ control }: { control: Control<OrderValues> }) {
  const values = useWatch({ control })
  return <p>Total: {(values.quantity ?? 0) * (values.price ?? 0)}</p>
}
```

**Correct (only the named fields):**

```tsx
function OrderTotal({ control }: { control: Control<OrderValues> }) {
  const [quantity, price] = useWatch({ control, name: ['quantity', 'price'] })
  return <p>Total: {quantity * price}</p>
}
```

**Correct (only when the result changes, for example with a field array):**

```tsx
function CartTotal({ control }: { control: Control<CartValues> }) {
  const total = useWatch({
    control,
    name: 'items',
    compute: (items) => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
  })
  return <p>Total: {total}</p>
}
```

Reference: [useWatch](https://react-hook-form.com/docs/usewatch)
