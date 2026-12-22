---
title: Choose shouldUnregister from Submission Semantics
impact: MEDIUM-HIGH
impactDescription: controls whether hidden fields are submitted
tags: formcfg, should-unregister, dynamic-forms, conditional-fields
---

## Choose shouldUnregister from Submission Semantics

By default, an unmounted field keeps its value and stays in the submitted data. That is right for multi-step forms, and wrong for a field that no longer applies. Set `shouldUnregister: true` on the fields that must disappear from the submission with their input.

**Incorrect (the company is submitted after the user switched back to a personal account):**

```tsx
function AccountForm() {
  const { control, register, handleSubmit } = useForm<AccountValues>({
    defaultValues: { type: 'personal' },
  })
  const type = useWatch({ control, name: 'type' })

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <select aria-label="Account type" {...register('type')}>
        <option value="personal">Personal</option>
        <option value="business">Business</option>
      </select>
      {type === 'business' && <input aria-label="Company" {...register('company')} />}
    </form>
  )
}
```

**Correct (the field leaves the data together with its input):**

```tsx
function AccountForm() {
  const { control, register, handleSubmit } = useForm<AccountValues>({
    defaultValues: { type: 'personal' },
  })
  const type = useWatch({ control, name: 'type' })

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <select aria-label="Account type" {...register('type')}>
        <option value="personal">Personal</option>
        <option value="business">Business</option>
      </select>
      {type === 'business' && <input aria-label="Company" {...register('company', { shouldUnregister: true })} />}
    </form>
  )
}
```

**When NOT to use:**
- Multi-step wizards: each step would lose its values when it unmounts
- Conditional fields that must keep their value while hidden
- Forms with `useFieldArray`: `shouldUnregister: true` is not supported there

Reference: [useForm - shouldUnregister](https://react-hook-form.com/docs/useform)
