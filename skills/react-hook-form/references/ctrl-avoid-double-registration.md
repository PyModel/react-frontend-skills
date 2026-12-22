---
title: Avoid Double Registration with useController
impact: HIGH
impactDescription: prevents validation rules from being removed
tags: ctrl, useController, register, double-registration
---

## Avoid Double Registration with useController

`useController` registers the field with its `rules`. A second `register(name)` on the same field replaces that registration. Without rules in the second call, the field has no rules any more, and an invalid form submits.

**Incorrect (register removes the required rule):**

```tsx
function EmailInput() {
  const { control, register } = useFormContext<EmailValues>()
  const { field, fieldState } = useController({
    control,
    name: 'email',
    rules: { required: 'Email is required' },
  })

  return (
    <div>
      <input aria-label="Email" {...field} {...register('email')} />
      {fieldState.error && <span role="alert">{fieldState.error.message}</span>}
    </div>
  )
}
```

**Correct (field contains everything that the input needs):**

```tsx
function EmailInput() {
  const { control } = useFormContext<EmailValues>()
  const { field, fieldState } = useController({
    control,
    name: 'email',
    rules: { required: 'Email is required' },
  })

  return (
    <div>
      <input aria-label="Email" aria-invalid={fieldState.invalid} {...field} />
      {fieldState.error && <span role="alert">{fieldState.error.message}</span>}
    </div>
  )
}
```

Reference: [useController](https://react-hook-form.com/docs/usecontroller)
