---
title: Wire Controller Field Props Correctly for UI Libraries
impact: HIGH
impactDescription: prevents controls that never change the form value
tags: ctrl, Controller, field-props, ui-libraries
---

## Wire Controller Field Props Correctly for UI Libraries

UI libraries use different names for the value and for the change handler. Map each part of `field`: `value` sets the display, `onChange` accepts an event or a plain value, `onBlur` marks the field as touched, `ref` receives focus on an error, and `name` and `disabled` belong on the control.

**Incorrect (the switch never calls onChange, so the form value never changes):**

```tsx
import { Switch } from 'radix-ui'

function NewsletterField({ control }: { control: Control<SettingsValues> }) {
  return (
    <Controller
      name="newsletter"
      control={control}
      render={({ field }) => <Switch.Root aria-label="Newsletter" {...field} />}
    />
  )
}
```

**Correct (map the props that differ, and pass the rest):**

```tsx
import { Switch } from 'radix-ui'

function NewsletterField({ control }: { control: Control<SettingsValues> }) {
  return (
    <Controller
      name="newsletter"
      control={control}
      render={({ field: { value, onChange, ...field } }) => (
        <Switch.Root aria-label="Newsletter" {...field} checked={value} onCheckedChange={onChange}>
          <Switch.Thumb />
        </Switch.Root>
      )}
    />
  )
}
```

**Common mappings by library:**
- Radix and shadcn Switch or Checkbox: `checked`, `onCheckedChange` (receives the value)
- Radix and shadcn Select: `value`, `onValueChange` (receives the value); `ref` and `onBlur` go on the trigger (see `integ-shadcn-select-wiring`)
- MUI TextField and Select: `value`, `onChange` (receives an event); `inputRef` instead of `ref`
- React Select: `value`, `onChange` (receives the option object)

Reference: [useController](https://react-hook-form.com/docs/usecontroller)
