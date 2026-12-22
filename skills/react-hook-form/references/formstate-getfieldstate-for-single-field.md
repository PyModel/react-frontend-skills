---
title: Use getFieldState and getErrors for Single-Field Reads
impact: MEDIUM
impactDescription: avoids a form-wide subscription for one field
tags: formstate, getFieldState, getErrors, single-field, subscription
---

## Use getFieldState and getErrors for Single-Field Reads

`getFieldState(name, formState)` returns `isDirty`, `isTouched`, `invalid`, `isValidating` and `error` of one field. It reads them from the `formState` that you pass, and it subscribes to all fields of that object. Pass the result of a `useFormState` that is limited to the field. In event handlers, call `getFieldState(name)` or `getErrors(name)`: they read the current value without a subscription. Not in the `onChange` or `onBlur` option of `register`: React Hook Form calls those before it validates, so the error is still the old one.

**Incorrect (the root formState: a blur on any field re-renders the whole form):**

```tsx
function SignupForm() {
  const { register, getFieldState, formState } = useForm({ defaultValues: { email: '', name: '' } })
  const { isTouched } = getFieldState('email', formState)

  return (
    <form>
      <input aria-label="Email" {...register('email')} />
      {!isTouched && <p>We never share your email.</p>}
      <input aria-label="Name" {...register('name')} />
    </form>
  )
}
```

**Correct (a child with a scoped subscription, and a plain read in the handler):**

```tsx
type SignupValues = { email: string; name: string }

function SignupForm() {
  const { control, register, trigger, getErrors } = useForm<SignupValues>({
    defaultValues: { email: '', name: '' },
    mode: 'onTouched', // After a failed trigger, typing validates again
  })

  const goToNextStep = async () => {
    if (await trigger('email')) return setStep(2)
    const error = getErrors('email')
    if (error) track('email_invalid', { type: error.type })
  }

  return (
    <form>
      <input aria-label="Email" {...register('email', { required: 'Email is required' })} />
      <EmailHint control={control} />
      <input aria-label="Name" {...register('name')} />
      <button type="button" onClick={goToNextStep}>Next</button>
    </form>
  )
}

function EmailHint({ control }: { control: Control<SignupValues> }) {
  const { errors, touchedFields } = useFormState({ control, name: 'email', exact: true })
  if (errors.email) return <p role="alert">{errors.email.message}</p>
  return touchedFields.email ? null : <p>We never share your email.</p>
}
```

When a component needs several states of its field, use `getFieldState('email', useFormState({ control, name: 'email', exact: true }))`.

Reference: [getFieldState](https://react-hook-form.com/docs/useform/getfieldstate) · [getErrors](https://react-hook-form.com/docs/useform/geterrors)
