---
title: Subscribe to Specific Field Names in useFormState
impact: MEDIUM
impactDescription: re-renders only for the state of the named field
tags: formstate, useFormState, name, exact, specific-fields
---

## Subscribe to Specific Field Names in useFormState

Without `name`, `useFormState` re-renders when the state of any field changes. With `name` it is limited to that field, and also to fields whose names share the prefix: `password` matches `passwordConfirm`. Add `exact: true` to limit it to the one field.

**Incorrect (re-renders when any field becomes dirty):**

```tsx
function PasswordHint({ control }: { control: Control<SignupValues> }) {
  const { errors, dirtyFields } = useFormState({ control })

  return dirtyFields.password && !errors.password ? <span>Password looks good!</span> : null
}
```

**Correct (re-renders only for the password field):**

```tsx
// The form uses mode: 'onChange'. In onSubmit mode there is no error before the first submit
function PasswordHint({ control }: { control: Control<SignupValues> }) {
  const { errors, dirtyFields } = useFormState({ control, name: 'password', exact: true })

  return dirtyFields.password && !errors.password ? <span>Password looks good!</span> : null
}
```

`name` also accepts an array: `name: ['email', 'password']`. Leave out `exact` when you want a whole group, for example `name: 'address'` for `address.street` and `address.city`.

Reference: [useFormState](https://react-hook-form.com/docs/useformstate)
