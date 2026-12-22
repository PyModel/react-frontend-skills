---
title: Align Submit Gating with Validation Mode
impact: MEDIUM
impactDescription: avoids a dead submit button and validation on every keystroke
tags: formstate, isValid, onSubmit, validation-mode, accessibility
---

## Align Submit Gating with Validation Mode

In an `onSubmit` form the errors appear on submit. A button that is disabled until `isValid` prevents exactly that, and the user does not learn what is wrong. Reading `formState.isValid` also makes React Hook Form validate the whole form on mount and on every change, even with `mode: 'onSubmit'`. With an expensive resolver that is work you did not ask for.

**Incorrect (the button is dead and no error explains why):**

```tsx
function SignupForm() {
  const { register, handleSubmit, formState: { errors, isValid } } = useForm({
    defaultValues: { email: '' },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input aria-label="Email" aria-invalid={!!errors.email} {...register('email', { required: 'Email is required' })} />
      {errors.email && <p role="alert">{errors.email.message}</p>}
      <button disabled={!isValid}>Sign up</button>
    </form>
  )
}
```

**Correct (keep submit available and prevent duplicate submissions):**

```tsx
function SignupForm() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { email: '' },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input aria-label="Email" aria-invalid={!!errors.email} {...register('email', { required: 'Email is required' })} />
      {errors.email && <p role="alert">{errors.email.message}</p>}
      <button disabled={isSubmitting}>{isSubmitting ? 'Signing up…' : 'Sign up'}</button>
    </form>
  )
}
```

`isSubmitting` stays `true` only until the promise that `onSubmit` returns settles, so return the promise of the request.

If the product requires a disabled button until the form is valid, use `mode: 'onChange'` or `'onTouched'`, and show next to the button what is still missing.

Reference: [React Hook Form formState](https://react-hook-form.com/docs/useform/formstate)
