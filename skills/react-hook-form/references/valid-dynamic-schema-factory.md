---
title: Use Schema Factory for Dynamic Validation
impact: LOW-MEDIUM
impactDescription: rebuilds the schema only when its input changes
tags: valid, schema, factory, dynamic, react-compiler
---

## Use Schema Factory for Dynamic Validation

`useForm` uses the resolver of the latest render, so a schema may depend on props. Build it in a function outside the component, and memoize the call by its inputs. React Compiler memoizes it for you; without the compiler, use `useMemo`. The factory also gives you a named type and a schema that you can test alone.

**Incorrect (a new schema on every render, and nothing to import into a test):**

```tsx
function OrderForm({ maxQuantity }: { maxQuantity: number }) {
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { quantity: 1 },
    resolver: zodResolver(z.object({ quantity: z.number().max(maxQuantity) })),
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <label>Quantity <input type="number" aria-invalid={!!errors.quantity} {...register('quantity', { valueAsNumber: true })} /></label>
      {errors.quantity && <p role="alert">{errors.quantity.message}</p>}
    </form>
  )
}
```

**Correct (factory outside the component, memoized by its input):**

```tsx
const createOrderSchema = (maxQuantity: number) =>
  z.object({ quantity: z.number().max(maxQuantity, `Maximum ${maxQuantity} items`) })

type OrderFormValues = z.infer<ReturnType<typeof createOrderSchema>>

function OrderForm({ maxQuantity }: { maxQuantity: number }) {
  const resolver = useMemo(() => zodResolver(createOrderSchema(maxQuantity)), [maxQuantity])
  const { register, handleSubmit, formState: { errors } } = useForm<OrderFormValues>({
    defaultValues: { quantity: 1 },
    resolver,
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <label>Quantity <input type="number" aria-invalid={!!errors.quantity} {...register('quantity', { valueAsNumber: true })} /></label>
      {errors.quantity && <p role="alert">{errors.quantity.message}</p>}
    </form>
  )
}
```

For a rule that depends on another field, do not rebuild the schema: use `refine` or a discriminated union (see `valid-inline-vs-resolver`).

Reference: [React Hook Form Resolvers](https://github.com/react-hook-form/resolvers)
