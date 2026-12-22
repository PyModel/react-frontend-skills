---
title: Use delayError to Debounce Rapid Error Display
impact: LOW-MEDIUM
impactDescription: shows no error while the user is still typing
tags: valid, delayError, debounce, user-experience
---

## Use delayError to Debounce Rapid Error Display

In `onChange` mode an error appears at the first character, before the user can satisfy the rule. `delayError` waits until the user stops typing for the given time. An input that becomes valid in time shows no error. An error that is already visible disappears at once when the input becomes valid.

**Incorrect ("Min 3 characters" appears after the first letter):**

```tsx
function SearchForm() {
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { query: '' },
    mode: 'onChange',
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input aria-label="Search" aria-invalid={!!errors.query} {...register('query', { minLength: { value: 3, message: 'Min 3 characters' } })} />
      {errors.query && <span role="alert">{errors.query.message}</span>}
    </form>
  )
}
```

**Correct (the error waits for a pause):**

```tsx
function SearchForm() {
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { query: '' },
    mode: 'onChange',
    delayError: 500, // Milliseconds after the last change; a submit shows errors at once
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input aria-label="Search" aria-invalid={!!errors.query} {...register('query', { minLength: { value: 3, message: 'Min 3 characters' } })} />
      {errors.query && <span role="alert">{errors.query.message}</span>}
    </form>
  )
}
```

If the first error can wait until the user leaves the field, use `mode: 'onTouched'` instead (see `formcfg-validation-mode`).

Reference: [useForm - delayError](https://react-hook-form.com/docs/useform)
