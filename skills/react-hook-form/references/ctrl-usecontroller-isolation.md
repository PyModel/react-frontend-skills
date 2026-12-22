---
title: Call useController in a Child Component, Not in the Form
impact: HIGH
impactDescription: typing re-renders one field instead of the whole form
tags: ctrl, useController, Controller, controlled-components, re-renders
---

## Call useController in a Child Component, Not in the Form

`useController` re-renders the component that calls it on every change of its field. Called next to `useForm`, it re-renders the whole form on each keystroke. Use `Controller`, which is a component of its own, or move the hook into a field component.

**Incorrect (each keystroke re-renders PaymentForm):**

```tsx
function PaymentForm() {
  const { control, handleSubmit } = useForm<PaymentValues>({
    defaultValues: { amount: '', currency: 'USD' },
  })
  const { field: amount } = useController({ name: 'amount', control })
  const { field: currency } = useController({ name: 'currency', control })

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <CurrencyInput {...amount} />
      <CurrencySelect {...currency} />
    </form>
  )
}
```

**Correct (Controller isolates each field):**

```tsx
function PaymentForm() {
  const { control, handleSubmit } = useForm<PaymentValues>({
    defaultValues: { amount: '', currency: 'USD' },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Controller name="amount" control={control} render={({ field }) => <CurrencyInput {...field} />} />
      <CurrencyField control={control} />
    </form>
  )
}

// The same isolation for a field that you use in several places
function CurrencyField({ control }: { control: Control<PaymentValues> }) {
  const { field } = useController({ name: 'currency', control })
  return <CurrencySelect {...field} />
}
```

Reference: [useController](https://react-hook-form.com/docs/usecontroller)
