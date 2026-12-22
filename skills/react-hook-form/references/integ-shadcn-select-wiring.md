---
title: Wire shadcn Select with onValueChange Instead of Spread
impact: MEDIUM
impactDescription: keeps shadcn Select bound to form state
tags: integ, shadcn, select, radix
---

## Wire shadcn Select with onValueChange Instead of Spread

shadcn's `Select` renders no element that the user can focus. It reports a new value through `onValueChange`, not `onChange`. Pass `name`, `value`, `disabled` and `onValueChange` to `Select`. Put `ref`, `onBlur`, `id` and `aria-invalid` on `SelectTrigger`, which is the element that receives focus.

**Incorrect (Select ignores onChange, so the form value never changes):**

```tsx
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

function CountryField({ control }: { control: Control<AddressValues> }) {
  return (
    <Controller
      name="country"
      control={control}
      render={({ field }) => (
        <Select {...field}>
          <SelectTrigger>
            <SelectValue placeholder="Select country" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="us">United States</SelectItem>
            <SelectItem value="uk">United Kingdom</SelectItem>
          </SelectContent>
        </Select>
      )}
    />
  )
}
```

**Correct (wire props individually):**

```tsx
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

function CountryField({ control }: { control: Control<AddressValues> }) {
  return (
    <Controller
      name="country"
      control={control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor="country">Country</FieldLabel>
          <Select
            name={field.name}
            value={field.value}
            disabled={field.disabled}
            onValueChange={field.onChange}
          >
            <SelectTrigger
              id="country"
              ref={field.ref}
              onBlur={field.onBlur}
              aria-invalid={fieldState.invalid}
            >
              <SelectValue placeholder="Select country" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="us">United States</SelectItem>
              <SelectItem value="uk">United Kingdom</SelectItem>
            </SelectContent>
          </Select>
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  )
}
```

**Base UI:** also pass `items` (`{ value, label }[]`) to `Select`. Without it the trigger shows `us`, not "United States".

**With `mode: 'onTouched'`:** the trigger loses the focus when the list opens, so `onBlur` shows the error before the user can choose. Call `field.onBlur()` in `onOpenChange` when the list closes instead.

Reference: [shadcn - React Hook Form](https://ui.shadcn.com/docs/forms/react-hook-form)
