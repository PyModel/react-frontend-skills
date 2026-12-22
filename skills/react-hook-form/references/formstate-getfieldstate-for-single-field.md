---
title: Use getFieldState and getErrors for Single-Field Reads
impact: MEDIUM
impactDescription: avoids a form-wide subscription for one field
tags: formstate, getFieldState, getErrors, single-field, subscription
---

## Use getFieldState and getErrors for Single-Field Reads

`getFieldState(name, formState)` returns `isDirty`, `isTouched`, `invalid`, `isValidating` and `error` of one field. It reads them from the `formState` that you pass, and it subscribes to all fields of that object. Pass the result of a `useFormState` that is limited to the field. In event handlers, call `getFieldState(name)` or `getErrors(name)`: they read the current value without a subscription.

**Incorrect (the root formState: a blur on any field re-renders the whole form):**

```tsx
function SignupForm() {
  const { register, getFieldState, formState } = useForm({ defaultValues: { email: '', name: '' } })
  const { isTouched } = getFieldState('email', formState)

  return (
    <form>
      <input {...register('email')} />
      {!isTouched && <p>We never share your email.</p>}
      <input {...register('name')} />
    </form>
  )
}
```

**Correct (a child with a scoped subscription, and a plain read in the handler):**

```tsx
type SignupValues = { email: string; name: string }

function SignupForm() {
  const { control, register, getErrors } = useForm<SignupValues>({
    defaultValues: { email: '', name: '' },
    mode: 'onTouched',
  })

  const trackEmailError = () => {
    const error = getErrors('email')
    if (error) track('email_invalid', { type: error.type })
  }

  return (
    <form>
      <input {...register('email', { required: 'Email is required', onBlur: trackEmailError })} />
      <EmailHint control={control} />
      <input {...register('name')} />
    </form>
  )
}

function EmailHint({ control }: { control: Control<SignupValues> }) {
  const { touchedFields } = useFormState({ control, name: 'email', exact: true })
  return touchedFields.email ? null : <p>We never share your email.</p>
}
```

When a component needs several states of its field, use `getFieldState('email', useFormState({ control, name: 'email', exact: true }))`.

Reference: [getFieldState](https://react-hook-form.com/docs/useform/getfieldstate) · [getErrors](https://react-hook-form.com/docs/useform/geterrors)
