---
title: Avoid Unnecessary Re-renders in Forms
impact: MEDIUM
impactDescription: a keystroke re-renders one field instead of the whole form
tags: perf, forms, re-renders, react-hook-form, isolation
---

## Avoid Unnecessary Re-renders in Forms

A `Controller` re-renders only its own field. `form.watch()` in the component that calls `useForm` removes that advantage: every change renders the whole form again, with every shadcn component in it. Read live values with `useWatch` in a child that shows them.

**Incorrect (a letter in the name field re-renders every field):**

```tsx
function CheckoutForm() {
  const form = useForm<CheckoutValues>({ defaultValues })
  const values = form.watch()

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <FieldGroup>
        <TextField control={form.control} name="name" label="Name" />
        <TextField control={form.control} name="coupon" label="Coupon" />
        <p>Total: {calculateTotal(values.items, values.coupon)}</p>
      </FieldGroup>
    </form>
  )
}
```

**Correct (only the total subscribes, and only to its two fields):**

```tsx
function CheckoutForm() {
  const form = useForm<CheckoutValues>({ defaultValues })

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <FieldGroup>
        <TextField control={form.control} name="name" label="Name" />
        <TextField control={form.control} name="coupon" label="Coupon" />
        <OrderTotal control={form.control} />
        <Button type="submit">Pay</Button>
      </FieldGroup>
    </form>
  )
}

function OrderTotal({ control }: { control: Control<CheckoutValues> }) {
  const [items, coupon] = useWatch({ control, name: ["items", "coupon"] })
  return <p>Total: {calculateTotal(items, coupon)}</p>
}
```

Read `isSubmitting` or `isDirty` the same way: `useFormState({ control })` in the submit button's component.

Reference: [useWatch](https://react-hook-form.com/docs/usewatch) · [useFormState](https://react-hook-form.com/docs/useformstate)
