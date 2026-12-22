---
title: Show Validation Errors at Appropriate Times
impact: MEDIUM-HIGH
impactDescription: no error while the user still types, and no error after the user corrected it
tags: form, validation, errors, ux, timing
---

## Show Validation Errors at Appropriate Times

Show the first error when the user submits or leaves the field, and remove it as soon as the value is correct. React Hook Form does this by default: `mode: "onSubmit"` validates on submit, and then `reValidateMode: "onChange"` validates on each change.

**Incorrect ("Invalid email" appears after the first letter):**

```tsx
const form = useForm<FormValues>({
  resolver: zodResolver(schema),
  mode: "onChange",
})
```

**Correct (the default: validate on submit, then on each change):**

```tsx
const form = useForm<FormValues>({
  resolver: zodResolver(schema),
})
```

**Correct (long form: the first error when the user leaves the field):**

```tsx
const form = useForm<FormValues>({
  resolver: zodResolver(schema),
  mode: "onTouched",
})
```

Do not use `mode: "onBlur"` for this. Before the first submit it validates only on blur, so the error stays visible while the user corrects the value. `reValidateMode` does not help, because it applies only after a submit.

Show the error next to the control: `data-invalid` on `Field`, `aria-invalid` on the control, and `FieldError` below it (see `form-use-react-hook-form-integration`).

Reference: [React Hook Form mode](https://react-hook-form.com/docs/useform#mode)
