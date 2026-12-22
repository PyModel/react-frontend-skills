---
title: Render Field Errors with ErrorMessage or Optional Chaining
impact: MEDIUM-HIGH
impactDescription: prevents runtime errors from undefined nested properties
tags: valid, errors, optional-chaining, nested-fields
---

## Render Field Errors with ErrorMessage or Optional Chaining

`errors` contains only the fields that have an error, so `errors.address` is `undefined` until one of its fields fails. The built-in `<ErrorMessage>` (7.88+) looks up the path and re-renders only itself when the error of the field changes. Otherwise use optional chaining. Give each rule a message: `required: true` produces an empty one.

**Incorrect (throws on the first render):**

```tsx
function AddressFields() {
  const { register, handleSubmit, formState: { errors } } = useForm<AddressForm>({
    defaultValues: { address: { street: '', city: '' } },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input aria-label="Street" {...register('address.street', { required: 'Required' })} />
      <span>{errors.address.street.message}</span>

      <input aria-label="City" {...register('address.city', { required: 'Required' })} />
      <span>{errors.address.city.message}</span>
    </form>
  )
}
```

**Correct (optional chaining for safe access):**

```tsx
function AddressFields() {
  const { register, handleSubmit, formState: { errors } } = useForm<AddressForm>({
    defaultValues: { address: { street: '', city: '' } },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input aria-label="Street" {...register('address.street', { required: 'Required' })} />
      <span role="alert">{errors.address?.street?.message}</span>

      <input aria-label="City" {...register('address.city', { required: 'Required' })} />
      <span role="alert">{errors.address?.city?.message}</span>
    </form>
  )
}
```

**Correct (built-in ErrorMessage, 7.88+):**

```tsx
import { useForm, ErrorMessage } from 'react-hook-form'

function AddressFields() {
  const { register, handleSubmit, control } = useForm<AddressForm>({
    defaultValues: { address: { street: '', city: '' } },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input
        {...register('address.street', { required: 'Street is required' })}
        aria-label="Street"
        aria-describedby="street-error"
      />
      {/* Subscribes to this field's error only; renders nothing when there is none */}
      <ErrorMessage
        control={control}
        name="address.street"
        render={({ message }) => <p id="street-error" role="alert">{message}</p>}
      />
    </form>
  )
}
```

Notes on the built-in component:
- It reads `control` or the nearest `FormProvider`. Without either, it throws.
- It has no `errors` prop and does not forward extra props through `as`. Set `id`, `role` or `className` inside `render`.
- `render` also receives `messages` (all errors for the field) when the form uses `criteriaMode: 'all'`.
- `name` also accepts `'root'` and `'root.serverError'` for form-level errors.
- For a lookup by path in plain code, `react-hook-form` exports `get`, so lodash is not needed.

Reference: [React Hook Form - ErrorMessage](https://react-hook-form.com/docs/useformstate/errormessage) · [Error messages](https://react-hook-form.com/advanced-usage/error-messages)
