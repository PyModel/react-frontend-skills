---
title: List formState Values, Not the Form Object, in Effect Dependencies
impact: MEDIUM
impactDescription: prevents effects that never run
tags: formcfg, useEffect, dependencies, formState
---

## List formState Values, Not the Form Object, in Effect Dependencies

`useForm` returns the same object on every render. An effect with `[form]` as its dependency runs once, and never again when `form.formState` changes. Destructure the state and the methods that the effect uses, and list them.

**Incorrect (the effect never runs after the submit):**

```tsx
function ContactForm() {
  const form = useForm({ defaultValues: { email: '' } })

  useEffect(() => {
    if (form.formState.isSubmitSuccessful) form.reset()
  }, [form])

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <label>Email <input {...form.register('email')} /></label>
    </form>
  )
}
```

**Correct (list the value):**

```tsx
function ContactForm() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitSuccessful },
  } = useForm({ defaultValues: { email: '' } })

  useEffect(() => {
    if (isSubmitSuccessful) reset()
  }, [isSubmitSuccessful, reset])

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <label>Email <input {...register('email')} /></label>
    </form>
  )
}
```

The methods (`reset`, `setValue`, `register`) keep their reference, so they never cause an extra run.

Reference: [useForm](https://react-hook-form.com/docs/useform)
