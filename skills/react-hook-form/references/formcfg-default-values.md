---
title: Always Provide defaultValues for Form Initialization
impact: HIGH
impactDescription: prevents uncontrolled inputs and a wrong isDirty
tags: formcfg, default-values, initialization, useForm
---

## Always Provide defaultValues for Form Initialization

`defaultValues` is what React Hook Form compares and resets to. Without it a field starts as `undefined`: a `Controller` input switches from uncontrolled to controlled, and a field that the user fills and empties again stays dirty. Give every field a default, and use an empty string instead of `undefined`.

**Incorrect (React warns about an uncontrolled input, and isDirty stays true after clearing):**

```tsx
function ProfileForm() {
  const { control, register, handleSubmit } = useForm<ProfileValues>()

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <label>First name <input {...register('firstName')} /></label>
      <Controller control={control} name="lastName" render={({ field }) => <label>Last name <input {...field} /></label>} />
    </form>
  )
}
```

**Correct (every field has a default):**

```tsx
function ProfileForm() {
  const { control, register, handleSubmit } = useForm<ProfileValues>({
    defaultValues: { firstName: '', lastName: '' },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <label>First name <input {...register('firstName')} /></label>
      <Controller control={control} name="lastName" render={({ field }) => <label>Last name <input {...field} /></label>} />
    </form>
  )
}
```

- `reset(user)` makes `user` the new defaults. A later `reset()` returns to `user`, not to the original `defaultValues`.
- Prefer plain objects and primitives. A class instance, such as a Dayjs or Moment object, is not cloned: replace it, never mutate it (see `adv-opaque-types`).

Reference: [useForm - defaultValues](https://react-hook-form.com/docs/useform)
