---
title: Read formState Properties Before Any Condition
impact: MEDIUM
impactDescription: prevents UI that misses a form state change
tags: formstate, formState, destructure, proxy, subscription
---

## Read formState Properties Before Any Condition

`formState` is a Proxy: a component subscribes to a property when it reads that property during render. A read behind `||`, `&&` or an early return does not happen on every render, so the component is not subscribed when the value changes. Destructure the properties at the top of the component.

**Incorrect (isValid is not read while isDirty is false: the button stays disabled after the first valid input):**

```tsx
function NameForm() {
  const { register, handleSubmit, formState } = useForm({ defaultValues: { name: '' }, mode: 'onChange' })

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <label>Name (required) <input {...register('name', { required: true })} /></label>
      <button disabled={!formState.isDirty || !formState.isValid}>Save</button>
    </form>
  )
}
```

**Correct (both properties are read on every render):**

```tsx
function NameForm() {
  const {
    register,
    handleSubmit,
    formState: { isDirty, isValid },
  } = useForm({ defaultValues: { name: '' }, mode: 'onChange' })

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <label>Name (required) <input {...register('name', { required: true })} /></label>
      <button disabled={!isDirty || !isValid}>Save</button>
    </form>
  )
}
```

The same applies to the result of `useFormState`. Do not destructure properties that you do not use: each one adds re-renders.

Reference: [formState](https://react-hook-form.com/docs/useform/formstate)
