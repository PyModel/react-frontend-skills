---
title: Validate Forms on Server with Actions
impact: MEDIUM
impactDescription: rejects invalid input that bypasses the client
tags: form, validation, server-actions, security
---

## Validate Forms on Server with Actions

Always validate form data on the server, even with client-side validation. Return structured errors for display.

**Incorrect (client-only validation):**

```typescript
'use client'

function SignupForm() {
  function handleSubmit(formData: FormData) {
    const email = formData.get('email') as string
    if (!email.includes('@')) {
      alert('Invalid email')  // Only client validation
      return
    }
    signup(formData)  // Server trusts input
  }

  return (
    <form action={handleSubmit}>
      <input name="email" type="email" />
      <button>Sign Up</button>
    </form>
  )
}
```

**Correct (server validation with error state):**

```typescript
// actions.ts
'use server'

import { z } from 'zod'

const signupSchema = z.object({
  email: z.email('Invalid email format'),
  password: z.string().min(8, 'Password must be 8+ characters')
})

type State = {
  errors?: { email?: string[]; password?: string[] }
  email?: string
  success?: boolean
}

export async function signup(prevState: State, formData: FormData): Promise<State> {
  const result = signupSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password')
  })

  if (!result.success) {
    // React resets the form after the action, so return the value to keep.
    // Never return the password.
    return {
      errors: z.flattenError(result.error).fieldErrors,
      email: String(formData.get('email') ?? '')
    }
  }

  await createUser(result.data)
  return { success: true }
}

// SignupForm.tsx
'use client'

import { useActionState } from 'react'
import { signup } from './actions'

function SignupForm() {
  const [{ errors, email, success }, formAction] = useActionState(signup, {})
  if (success) return <p role="status">Account created</p>

  return (
    <form action={formAction}>
      <label>Email <input name="email" type="email" defaultValue={email} aria-invalid={!!errors?.email} /></label>
      {errors?.email && <p role="alert">{errors.email[0]}</p>}

      <label>Password <input name="password" type="password" aria-invalid={!!errors?.password} /></label>
      {errors?.password && <p role="alert">{errors.password[0]}</p>}

      <button>Sign Up</button>
    </form>
  )
}
```
