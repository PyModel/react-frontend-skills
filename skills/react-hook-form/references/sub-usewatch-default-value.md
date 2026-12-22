---
title: Give Watched Fields a Default in useForm
impact: MEDIUM
impactDescription: prevents undefined values and two different defaults
tags: sub, useWatch, default-value, defaultValues
---

## Give Watched Fields a Default in useForm

`useWatch` returns the value from `useForm({ defaultValues })` on the first render. Without that default it returns `undefined` until the user edits the field. A `defaultValue` in `useWatch` hides this only in that one hook: the form itself, `getValues` and the submitted data still have `undefined`.

**Incorrect (the summary shows 1, and the form submits undefined):**

```tsx
type OrderValues = { note: string; quantity?: number }

function OrderForm() {
  const { control, handleSubmit } = useForm<OrderValues>({ defaultValues: { note: '' } })
  const quantity = useWatch({ control, name: 'quantity', defaultValue: 1 })

  return <form onSubmit={handleSubmit(onSubmit)}>Quantity: {quantity}</form>
}
```

**Correct (one default for the whole form):**

```tsx
type OrderValues = { note: string; quantity: number }

function OrderForm() {
  const { control, handleSubmit } = useForm<OrderValues>({ defaultValues: { note: '', quantity: 1 } })
  const quantity = useWatch({ control, name: 'quantity' })

  return <form onSubmit={handleSubmit(onSubmit)}>Quantity: {quantity}</form>
}
```

Reference: [useWatch](https://react-hook-form.com/docs/usewatch)
