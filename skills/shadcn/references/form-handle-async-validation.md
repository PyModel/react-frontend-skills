---
title: Handle Async Validation with Debouncing
impact: MEDIUM-HIGH
impactDescription: one request per pause instead of one per keystroke, and an error that does not disappear
tags: form, async, validation, debounce, api
---

## Handle Async Validation with Debouncing

A server check such as "is this username free" has two parts: early feedback while the user types, and the real check on submit. Debounce the first one and show its result with `form.setError`. Repeat the check inside `onSubmit`, because `handleSubmit` replaces the errors with the resolver result.

Keep the default `mode`. With `mode: "onBlur"` or `"onTouched"` the resolver runs when the user leaves the field, finds no schema error, and removes the error that you set.

**Incorrect (one request per keystroke):**

```tsx
const schema = z.object({
  username: z.string().min(3).refine(
    async (username) => (await fetch(`/api/usernames/${username}`)).ok,
    { error: "Username already taken" }
  ),
})

function UsernameForm() {
  const form = useForm({ resolver: zodResolver(schema), mode: "onChange" })

  return <form onSubmit={form.handleSubmit(onSubmit)}>{/* ... */}</form>
}
```

**Correct (debounced feedback, authoritative check on submit):**

```tsx
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import { useDebouncedCallback } from "use-debounce"
import { z } from "zod"

const schema = z.object({
  username: z.string().min(3, { error: "Use at least 3 characters" }),
})
type FormValues = z.infer<typeof schema>

const takenError = { type: "server", message: "Username already taken" }

function UsernameForm() {
  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { username: "" } })

  const checkUsername = useDebouncedCallback(async (username: string) => {
    if (!schema.shape.username.safeParse(username).success) return
    // Early feedback only: the submit checks again, so ignore a failure here
    const available = await isUsernameAvailable(username).catch(() => true)
    // Ignore an answer for a value that is no longer in the input
    if (!available && form.getValues("username") === username) form.setError("username", takenError)
  }, 500)

  async function onSubmit(values: FormValues) {
    checkUsername.cancel() // After the insert it would report the user's own name as taken
    try {
      if (await isUsernameAvailable(values.username)) await createAccount(values)
      else form.setError("username", takenError)
    } catch {
      form.setError("root", { message: "The account was not created. Try again." })
    }
  }

  const { errors, isSubmitting } = form.formState

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <Controller
        name="username"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>Username</FieldLabel>
            <Input
              {...field}
              id={field.name}
              aria-invalid={fieldState.invalid}
              aria-describedby={fieldState.invalid ? "username-error" : undefined}
              onChange={(event) => {
                form.clearErrors("username")
                field.onChange(event)
                void checkUsername(event.target.value)
              }}
            />
            {fieldState.invalid && <FieldError id="username-error" errors={[fieldState.error]} />}
          </Field>
        )}
      />
      {errors.root && <FieldError errors={[errors.root]} />}
      <Button type="submit" disabled={isSubmitting}>Create account</Button>
    </form>
  )
}
```

The server must still enforce uniqueness: another user can take the name between the check and the insert.

Reference: [setError](https://react-hook-form.com/docs/useform/seterror) · [use-debounce](https://github.com/xnimorz/use-debounce)
