---
title: Reset Form State Correctly After Submission
impact: MEDIUM-HIGH
impactDescription: clears a sent form, and keeps an edit form in step with its data
tags: form, reset, state, react-hook-form, submission
---

## Reset Form State Correctly After Submission

After a successful submit, call `form.reset()`: it restores `defaultValues` and clears errors, dirty fields and the submitted state. Keep the values when the request fails, so the user can try again. Give every `Controller` field a default value, because `reset()` returns the field to it.

**Incorrect (the sent message stays in the form, and a second click sends it again):**

```tsx
function ContactForm() {
  const form = useForm<ContactValues>({ resolver: zodResolver(contactSchema) })

  const onSubmit = async (data: ContactValues) => {
    await submitContact(data)
  }

  return <form onSubmit={form.handleSubmit(onSubmit)}>{/* ... */}</form>
}
```

**Correct (reset after success, keep the values after a failure):**

```tsx
function ContactForm() {
  const form = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", message: "" },
  })
  const { errors, isSubmitting } = form.formState

  const onSubmit = async (data: ContactValues) => {
    try {
      await submitContact(data)
      form.reset()
    } catch {
      form.setError("root", { message: "The message was not sent. Try again." })
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <FieldGroup>
        {/* One Controller + Field per value */}
        {errors.root && <FieldError errors={[errors.root]} />}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Spinner data-icon="inline-start" />}
          Send
        </Button>
      </FieldGroup>
    </form>
  )
}
```

**Edit form (pass loaded data to `values`, not to `reset()` in an effect):**

```tsx
function EditProfileForm({ user }: { user: ProfileValues | undefined }) {
  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: "", email: "" },
    values: user,
    resetOptions: { keepDirtyValues: true }, // A refetch keeps what the user typed
  })

  return <form onSubmit={form.handleSubmit(onSubmit)}>{/* ... */}</form>
}
```

After a successful save, call `form.reset(data)` with the saved values, so that `isDirty` becomes `false`.

Reference: [React Hook Form reset](https://react-hook-form.com/docs/useform/reset)
