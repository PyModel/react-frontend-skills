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
  const { register, handleSubmit, watch } = useForm({
    defaultValues: { email: '', billingAddressSame: true, billingStreet: '' },
  })
  const billingAddressSame = watch('billingAddressSame')

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input {...register('email', {
        required: 'Email required',
        pattern: { value: /^\S+@\S+$/i, message: 'Invalid email' },
      })} />
      <input {...register('billingAddressSame')} type="checkbox" />
      <input {...register('billingStreet', {
        required: !billingAddressSame && 'Street required',
      })} />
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

type CheckoutFormValues = z.infer<typeof checkoutSchema>

function CheckoutForm() {
  const { register, handleSubmit } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { email: '', billingAddressSame: true, billingStreet: '' },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input {...register('email')} />
      <input {...register('billingAddressSame')} type="checkbox" />
      <input {...register('billingStreet')} />
    </form>
  )
}
```

Reference: [React Hook Form Resolvers](https://github.com/react-hook-form/resolvers)
