---
title: Choose Post-Submit Revalidation Deliberately
impact: LOW-MEDIUM
impactDescription: balances correction feedback against validation cost after the first submit
tags: formcfg, revalidate-mode, re-renders, useForm
---

## Choose Post-Submit Revalidation Deliberately

After the first submit, `reValidateMode` replaces `mode`: it controls when a field that the user edits validates again. The default `onChange` confirms each correction at once. Choose `onBlur` when validation is expensive, or when an error must not change while the user types. This is a UX trade-off, not a universal performance rule.

**Incorrect (the error stays visible after the user corrected it):**

```typescript
const { register, handleSubmit } = useForm({
  defaultValues: { username: '' },
  reValidateMode: 'onSubmit', // Validates again only on the next submit
})
```

**Correct (keep the default):**

```typescript
const { register, handleSubmit } = useForm({
  defaultValues: { username: '' }, // reValidateMode: 'onChange'
})
```

**Correct (expensive validation, for example a resolver that calls the server):**

```typescript
const { register, handleSubmit } = useForm({
  defaultValues: { username: '' },
  resolver: checkUsernameOnServer,
  reValidateMode: 'onBlur', // One request per edit instead of one per keystroke
})
```

Reference: [useForm - reValidateMode](https://react-hook-form.com/docs/useform)
