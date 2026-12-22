---
title: Prefer Resolver Over Inline Validation for Complex Rules
impact: MEDIUM-HIGH
impactDescription: one schema for the rules, the types and the server
tags: valid, resolver, inline-validation, schema
---

## Prefer Resolver Over Inline Validation for Complex Rules

Inline rules in `register()` are good for a few independent fields. When rules depend on each other, or when the server validates the same data, use one schema with a resolver. Do not mix the two: with a `resolver`, the rules in `register()` do not run.

**Incorrect (rules spread over the inputs, and watch re-renders the form to feed one of them):**

```tsx
function CheckoutForm() {
  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    defaultValues: { email: '', billingAddressSame: true, billingStreet: '' },
  })
  const billingAddressSame = watch('billingAddressSame')

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input aria-label="Email" {...register('email', {
        required: 'Email required',
        pattern: { value: /^\S+@\S+$/i, message: 'Invalid email' },
      })} />
      <label><input {...register('billingAddressSame')} type="checkbox" /> Billing address is the same</label>
      <input aria-label="Billing street" {...register('billingStreet', {
        required: !billingAddressSame && 'Street required',
      })} />
      {errors.billingStreet && <p role="alert">{errors.billingStreet.message}</p>}
    </form>
  )
}
```

**Correct (resolver centralizes all validation):**

```tsx
const checkoutSchema = z.object({
  email: z.email('Invalid email'),
  billingAddressSame: z.boolean(),
  billingStreet: z.string().optional(),
}).refine(
  (data) => data.billingAddressSame || data.billingStreet,
  { error: 'Street required', path: ['billingStreet'] }
)

function CheckoutForm() {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { email: '', billingAddressSame: true, billingStreet: '' },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input aria-label="Email" aria-invalid={!!errors.email} {...register('email')} />
      {errors.email && <p role="alert">{errors.email.message}</p>}
      <label><input {...register('billingAddressSame')} type="checkbox" /> Billing address is the same</label>
      <input aria-label="Billing street" aria-invalid={!!errors.billingStreet} {...register('billingStreet')} />
      {errors.billingStreet && <p role="alert">{errors.billingStreet.message}</p>}
    </form>
  )
}
```

Reference: [React Hook Form Resolvers](https://github.com/react-hook-form/resolvers)
