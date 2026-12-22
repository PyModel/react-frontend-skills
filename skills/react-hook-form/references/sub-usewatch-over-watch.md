---
title: Use useWatch Instead of watch for Isolated Re-renders
impact: HIGH
impactDescription: a value change re-renders one child instead of the whole form
tags: sub, useWatch, watch, re-renders, subscription
---

## Use useWatch Instead of watch for Isolated Re-renders

`watch()` re-renders the component that calls `useForm`, and with it the whole form. `useWatch()` in a child re-renders only that child.

**Incorrect (watch at root causes entire form to re-render):**

```tsx
function CheckoutForm() {
  const { register, watch, handleSubmit } = useForm<CheckoutValues>({
    defaultValues: { paymentMethod: 'card', shippingMethod: 'standard' },
  })
  const shippingMethod = watch('shippingMethod')

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <select aria-label="Shipping method" {...register('shippingMethod')}>
        <option value="standard">Standard</option>
        <option value="express">Express</option>
      </select>
      <ShippingCost method={shippingMethod} />
      <PaymentFields register={register} />
    </form>
  )
}
```

**Correct (useWatch isolates re-render to child component):**

```tsx
function CheckoutForm() {
  const { register, handleSubmit, control } = useForm<CheckoutValues>({
    defaultValues: { paymentMethod: 'card', shippingMethod: 'standard' },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <select aria-label="Shipping method" {...register('shippingMethod')}>
        <option value="standard">Standard</option>
        <option value="express">Express</option>
      </select>
      <ShippingCostDisplay control={control} />
      <PaymentFields register={register} />
    </form>
  )
}

function ShippingCostDisplay({ control }: { control: Control<CheckoutValues> }) {
  const shippingMethod = useWatch({ control, name: 'shippingMethod' })
  return <ShippingCost method={shippingMethod} />
}
```

**React Compiler:** the compiler skips every component that calls `watch`, because `watch` keeps its reference and its cached result would be stale. `useWatch` is safe to compile.

Reference: [useWatch](https://react-hook-form.com/docs/usewatch)
