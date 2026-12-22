---
title: Use Controller for Material UI Components
impact: MEDIUM
impactDescription: keeps the label, value and focus of MUI inputs in step with the form
tags: integ, mui, material-ui, Controller, inputRef
---

## Use Controller for Material UI Components

`register` stores what the user types into a `TextField`, but MUI does not see values that React Hook Form writes to the DOM. After `reset()` or `setValue()` the label stays on top of the text. `Controller` passes the value as a prop. Give `field.ref` to `inputRef`: `ref` points to the outer `div`, which cannot receive focus on an error.

**Incorrect (after reset the label covers the value):**

```tsx
import { TextField } from '@mui/material'

function EmailField({ register }: { register: UseFormRegister<EmailValues> }) {
  return <TextField label="Email" {...register('email')} />
}
```

**Correct (controlled value, and inputRef for focus):**

```tsx
import { TextField } from '@mui/material'

function EmailField({ control }: { control: Control<EmailValues> }) {
  return (
    <Controller
      name="email"
      control={control}
      rules={{ required: 'Email is required' }}
      render={({ field: { ref, ...field }, fieldState }) => (
        <TextField
          {...field}
          inputRef={ref}
          label="Email"
          error={fieldState.invalid}
          helperText={fieldState.error?.message}
        />
      )}
    />
  )
}
```

Put this wrapper around each MUI component once and use it in every form.

Reference: [FAQ - component libraries](https://react-hook-form.com/faqs#Componentlibraryboilerplate)
