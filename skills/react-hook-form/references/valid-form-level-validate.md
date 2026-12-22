---
title: Validate Across Fields with validate, Not watch and setError
impact: MEDIUM-HIGH
impactDescription: cross-field rules that run on submit and clear by themselves
tags: valid, validation, cross-field, deps, useForm
---

## Validate Across Fields with validate, Not watch and setError

An error that an effect sets with `setError` is not a rule: the next submit ignores it, and nothing clears it when the other field changes. Without a resolver, put the comparison in `validate`. Use the `validate` of a field when the error belongs to that field, and the form-level `validate` of `useForm` when it belongs to the whole form.

**Incorrect (the form submits although the passwords differ):**

```tsx
function PasswordForm() {
  const { register, watch, setError, handleSubmit } = useForm<PasswordValues>({
    defaultValues: { password: '', confirm: '' },
  })
  const password = watch('password')
  const confirm = watch('confirm')

  useEffect(() => {
    if (password !== confirm) setError('confirm', { message: 'Passwords do not match' })
  }, [password, confirm, setError])

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input type="password" aria-label="Password" {...register('password')} />
      <input type="password" aria-label="Confirm password" {...register('confirm')} />
    </form>
  )
}
```

**Correct (the error belongs to one field):**

```tsx
function PasswordForm() {
  const { register, handleSubmit, formState: { errors } } = useForm<PasswordValues>({
    defaultValues: { password: '', confirm: '' },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      {/* deps: a change of password validates confirm again */}
      <input type="password" aria-label="Password" {...register('password', { deps: 'confirm' })} />
      <input
        type="password"
        aria-label="Confirm password"
        aria-invalid={!!errors.confirm}
        {...register('confirm', {
          validate: (value, values) => value === values.password || 'Passwords do not match',
        })}
      />
      {errors.confirm && <p role="alert">{errors.confirm.message}</p>}
    </form>
  )
}
```

**Correct (the error belongs to the form):**

```tsx
function DateRangeForm() {
  const { register, handleSubmit, formState: { errors } } = useForm<DateRangeValues>({
    defaultValues: { start: '', end: '' },
    // Return true when valid. undefined and false count as an error
    validate: ({ formValues }) =>
      !formValues.end || formValues.start <= formValues.end || 'The end date must not be before the start date',
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <label>Start <input type="date" {...register('start')} /></label>
      <label>End <input type="date" {...register('end')} /></label>
      {errors.form && <p role="alert">{errors.form.message}</p>}
    </form>
  )
}
```

- The form-level `validate` can also return `{ field: { type, message } }`. Those errors are at `errors.form.field`, not at `errors.field`.
- With a `resolver`, neither kind of `validate` runs. Put the rule in the schema (see `valid-inline-vs-resolver`).

Reference: [useForm - validate](https://react-hook-form.com/docs/useform)
