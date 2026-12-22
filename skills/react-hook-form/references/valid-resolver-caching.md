---
title: Define the Schema Outside the Component
impact: MEDIUM
impactDescription: prevents schema recreation on every render
tags: valid, resolver, schema, zod
---

## Define the Schema Outside the Component

A schema inside the component is built again on every render, and it cannot be exported for the server or for tests. Define it at module level, and infer the type of the form values from it.

**Incorrect (schema recreated on every render):**

```tsx
function RegistrationForm() {
  const schema = z.object({
    email: z.email(),
    password: z.string().min(8),
  })

  const { register, handleSubmit } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input {...register('email')} />
      <input {...register('password')} type="password" />
    </form>
  )
}
```

**Correct (built once, when the module loads):**

```tsx
const registrationSchema = z.object({
  email: z.email(),
  password: z.string().min(8),
})

type RegistrationValues = z.infer<typeof registrationSchema>

function RegistrationForm() {
  const { register, handleSubmit } = useForm<RegistrationValues>({
    resolver: zodResolver(registrationSchema),
    defaultValues: { email: '', password: '' },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input {...register('email')} />
      <input {...register('password')} type="password" />
    </form>
  )
}
```

When the schema depends on props, see `valid-dynamic-schema-factory`.

Reference: [React Hook Form Resolvers](https://github.com/react-hook-form/resolvers)
