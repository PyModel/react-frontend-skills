---
title: Read One-Time Values with getValues, Not watch
impact: MEDIUM
impactDescription: prevents a permanent form-wide subscription
tags: sub, watch, getValues, event-handler, one-time-read
---

## Read One-Time Values with getValues, Not watch

A call to `watch('email')` subscribes the form component, also when you call it in an event handler. From then on, every change of the field re-renders the form. `getValues('email')` reads the current value and does not subscribe.

**Incorrect (after the first click, every keystroke in email re-renders the form):**

```tsx
function SignupForm() {
  const { register, handleSubmit, watch } = useForm({ defaultValues: { email: '' } })

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <label>Email <input {...register('email')} /></label>
      <button type="button" onClick={() => sendCode(watch('email'))}>Send code</button>
    </form>
  )
}
```

**Correct (getValues for a one-time read):**

```tsx
function SignupForm() {
  const { register, handleSubmit, getValues } = useForm({ defaultValues: { email: '' } })

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <label>Email <input {...register('email')} /></label>
      <button type="button" onClick={() => sendCode(getValues('email'))}>Send code</button>
    </form>
  )
}
```

Do not call `getValues()` during render to display a value: nothing re-renders when it changes, and React Compiler caches the result. Use `useWatch` to display values.

Reference: [useForm - getValues](https://react-hook-form.com/docs/useform/getvalues)
