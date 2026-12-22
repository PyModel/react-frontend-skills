---
title: Choose Validation Mode from UX and Validation Cost
impact: MEDIUM
impactDescription: shows errors when the user can act on them
tags: formcfg, validation-mode, re-renders, useForm
---

## Choose Validation Mode from UX and Validation Cost

`mode` controls when React Hook Form validates before the first submit. After it, `reValidateMode` takes over. `onSubmit` is the default and does the least validation work.

| `mode` | Validates before the first submit | Use for |
|---|---|---|
| `onSubmit` (default) | On submit | Most forms |
| `onTouched` | On the first blur, then on every change | Long forms with early feedback |
| `onBlur` | On every blur | Expensive validation with early feedback |
| `onChange` | On every change | Live feedback, such as password rules |
| `all` | On blur and on change, also after the submit | Rarely needed |

**Incorrect (an error after the first letter of an email address):**

```tsx
function RegistrationForm() {
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { email: '' },
    mode: 'onChange',
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <label htmlFor="email">Email</label>
      <input id="email" {...register('email', { pattern: { value: /^\S+@\S+$/, message: 'Enter a valid email' } })} />
      {errors.email && <span role="alert">{errors.email.message}</span>}
    </form>
  )
}
```

**Correct (the error appears when the user leaves the field, and goes while they correct it):**

```tsx
function RegistrationForm() {
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { email: '' },
    mode: 'onTouched',
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <label htmlFor="email">Email</label>
      <input id="email" aria-invalid={!!errors.email} {...register('email', { pattern: { value: /^\S+@\S+$/, message: 'Enter a valid email' } })} />
      {errors.email && <span role="alert">{errors.email.message}</span>}
    </form>
  )
}
```

Reference: [useForm - mode](https://react-hook-form.com/docs/useform)
