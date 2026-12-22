---
title: Use useFormState for Isolated State Subscriptions
impact: MEDIUM
impactDescription: a state change re-renders one child instead of the whole form
tags: formstate, useFormState, isolation, re-renders
---

## Use useFormState for Isolated State Subscriptions

A `formState` property that you read next to `useForm` re-renders the whole form when it changes. `useFormState` in a child re-renders only that child.

**Incorrect (the first keystroke and each error re-render the whole form):**

```tsx
function ContactForm() {
  const { register, handleSubmit, formState: { errors, isDirty } } = useForm({
    defaultValues: { email: '', message: '' },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input aria-label="Email" {...register('email', { required: 'Email is required' })} />
      {errors.email && <span role="alert">{errors.email.message}</span>}
      <textarea aria-label="Message" {...register('message')} />
      {isDirty && <span>Unsaved changes</span>}
    </form>
  )
}
```

**Correct (each child subscribes to what it shows):**

```tsx
type ContactValues = { email: string; message: string }

function ContactForm() {
  const { register, handleSubmit, control } = useForm<ContactValues>({
    defaultValues: { email: '', message: '' },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input aria-label="Email" {...register('email', { required: 'Email is required' })} />
      <EmailError control={control} />
      <textarea aria-label="Message" {...register('message')} />
      <SaveIndicator control={control} />
    </form>
  )
}

function EmailError({ control }: { control: Control<ContactValues> }) {
  const { errors } = useFormState({ control, name: 'email', exact: true })
  return errors.email ? <span role="alert">{errors.email.message}</span> : null
}

function SaveIndicator({ control }: { control: Control<ContactValues> }) {
  const { isDirty } = useFormState({ control })
  return isDirty ? <span>Unsaved changes</span> : null
}
```

For a plain message, the built-in `<ErrorMessage control={control} name="email" />` replaces `EmailError` (see `valid-error-message-strategy`). A small form does not need this split.

Reference: [useFormState](https://react-hook-form.com/docs/useformstate)
