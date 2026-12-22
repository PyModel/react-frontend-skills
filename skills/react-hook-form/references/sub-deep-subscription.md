---
title: Subscribe Deep in Component Tree Where Data Is Needed
impact: HIGH
impactDescription: a value change re-renders one section instead of the page
tags: sub, subscription, component-tree, re-renders
---

## Subscribe Deep in Component Tree Where Data Is Needed

`useWatch` re-renders the component that calls it, and with it every child that this component renders. Call it in the component that uses the value, not in a parent that passes it down.

**Incorrect (the parent subscribes, so all sections re-render):**

```tsx
function CheckoutPage() {
  const { control, register, handleSubmit } = useForm<CheckoutValues>({
    defaultValues: { paymentMethod: 'card', shippingMethod: 'standard' },
  })
  const paymentMethod = useWatch({ control, name: 'paymentMethod' })

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <ShippingSection register={register} />
      <BillingSection register={register} />
      <PaymentSection
        register={register}
        paymentMethod={paymentMethod}
      />
    </form>
  )
}
```

**Correct (subscription at leaf component isolates re-renders):**

```tsx
function CheckoutPage() {
  const { control, register, handleSubmit } = useForm<CheckoutValues>({
    defaultValues: { paymentMethod: 'card', shippingMethod: 'standard' },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <ShippingSection register={register} />
      <BillingSection register={register} />
      <PaymentSection register={register} control={control} />
    </form>
  )
}

type PaymentSectionProps = {
  register: UseFormRegister<CheckoutValues>
  control: Control<CheckoutValues>
}

function PaymentSection({ register, control }: PaymentSectionProps) {
  const paymentMethod = useWatch({ control, name: 'paymentMethod' })

  return (
    <div>
      <select aria-label="Payment method" {...register('paymentMethod')}>
        <option value="card">Credit Card</option>
        <option value="paypal">PayPal</option>
      </select>
      {paymentMethod === 'card' && <CardFields register={register} />}
    </div>
  )
}
```

Reference: [useWatch](https://react-hook-form.com/docs/usewatch)
