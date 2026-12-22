---
title: Use useFormContext Sparingly for Deep Nesting
impact: LOW-MEDIUM
impactDescription: keeps the form dependency of a component visible in its props
tags: sub, useFormContext, FormProvider, prop-drilling
---

## Use useFormContext Sparingly for Deep Nesting

`useFormContext` is intended for deeply nested structures, where passing the form as a prop is inconvenient. A component that uses it works only inside a `FormProvider`, and its props do not show that. For a direct child, pass `register` or `control`.

**Incorrect (a hidden dependency for one level of nesting):**

```tsx
function ContactForm() {
  const methods = useForm<ContactFormValues>({ defaultValues: { name: '' } })

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(onSubmit)}>
        <NameInput />
      </form>
    </FormProvider>
  )
}

function NameInput() {
  const { register } = useFormContext<ContactFormValues>()
  return <label>Name <input {...register('name')} /></label>
}
```

**Correct (an explicit, type-checked prop):**

```tsx
function ContactForm() {
  const { register, handleSubmit } = useForm<ContactFormValues>({ defaultValues: { name: '' } })

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <NameInput register={register} />
    </form>
  )
}

function NameInput({ register }: { register: UseFormRegister<ContactFormValues> }) {
  return <label>Name <input {...register('name')} /></label>
}
```

**When to use useFormContext:**
- The components between the form and the field would only pass the props through
- Field components that many forms share
- The generic type argument is not checked against the provider: pass the values type of the form that renders the component

Reference: [useFormContext](https://react-hook-form.com/docs/useformcontext)
