---
title: Submit to a Server Action with handleSubmit and useActionState
impact: MEDIUM-HIGH
impactDescription: one validated submit path with typed results and server errors in the form
tags: integ, submit, server-actions, useActionState, typescript
---

## Submit to a Server Action with handleSubmit and useActionState

`handleSubmit(onValid)` returns an event handler. It validates, then calls `onValid` with the typed values. Dispatch the action of `useActionState` there, inside `startTransition`. Return field errors from the action, and pass them to the `errors` option of `useForm`.

**Incorrect (useForm has no action option, and an action defined in a Client Component does not compile):**

```tsx
const form = useForm<SignupValues>({
  defaultValues: { email: '' },
  action: async (values: SignupValues) => {
    'use server'
    return createUser(values)
  },
})
```

**Correct (the action parses the input again and returns field errors):**

```tsx
// actions.ts
'use server'

import { z } from 'zod'

const SignupInput = z.object({ email: z.email('Enter a valid email') })

export type SignupState = { fieldErrors: { email?: string } }

export async function signUp(_previous: SignupState, input: unknown): Promise<SignupState> {
  // Anyone can call a Server Action with any payload
  const result = SignupInput.safeParse(input)
  if (!result.success) return { fieldErrors: { email: result.error.issues[0]?.message } }
  if (await isEmailTaken(result.data.email)) return { fieldErrors: { email: 'This email is in use' } }

  await createUser(result.data)
  return { fieldErrors: {} }
}
```

**Correct (client validation first, then the action):**

```tsx
// signup-form.tsx
'use client'

function SignupForm() {
  const [state, submitAction, isPending] = useActionState<SignupState, unknown>(signUp, {
    fieldErrors: {},
  })

  // The errors option needs a stable object: a new one on each render causes endless renders
  const errors = useMemo<FieldErrors<SignupValues>>(
    () => (state.fieldErrors.email ? { email: { type: 'server', message: state.fieldErrors.email } } : {}),
    [state]
  )
  const form = useForm<SignupValues>({ defaultValues: { email: '' }, errors })
  const emailError = form.formState.errors.email

  return (
    <form onSubmit={form.handleSubmit((values) => startTransition(() => submitAction(values)))}>
      <input aria-label="Email" aria-invalid={!!emailError} {...form.register('email', { required: 'Email is required' })} />
      {emailError && <p role="alert">{emailError.message}</p>}
      <button disabled={isPending}>Sign up</button>
    </form>
  )
}
```

**Correct (read the result where you submit):**

```tsx
const form = useForm<SignupValues>({ defaultValues: { email: '' } })

const save = async () => {
  // The promise has the result of onValid, or undefined when the form is invalid
  const user = await form.handleSubmit((values) => createUser(values))()
  if (user) router.push(`/users/${user.id}`)
}
```

An error that `onValid` throws rejects this promise: catch it, and show it with `setError('root.server', { message })`.

Reference: [Server Actions](https://react-hook-form.com/advanced-usage/server-actions) · [handleSubmit](https://react-hook-form.com/docs/useform/handlesubmit)
