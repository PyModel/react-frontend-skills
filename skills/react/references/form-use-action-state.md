---
title: Use useActionState for Form State Management
impact: HIGH
impactDescription: declarative form handling, automatic pending states
tags: form, useActionState, actions, mutation
---

## Use useActionState for Form State Management

`useActionState` keeps the last result of an action in state and gives you its pending flag. Return expected errors as state; a thrown error goes to the nearest error boundary.

**Incorrect (manual form state management):**

```typescript
'use client'

import { useState } from 'react'

function LoginForm() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.SubmitEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      await login(email)
    } catch {
      setError('Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <input value={email} onChange={e => setEmail(e.target.value)} />
      {error && <p>{error}</p>}
      <button disabled={loading}>{loading ? 'Loading...' : 'Login'}</button>
    </form>
  )
}
```

**Correct (useActionState with a Server Function):**

```typescript
// actions.ts
'use server'

type LoginState = { error?: string; email?: string }

export async function login(prevState: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get('email'))
  const result = await authenticate(email)
  // Return the submitted value too: React resets the fields after the action
  return result.ok ? {} : { error: result.message, email }
}

// LoginForm.tsx
'use client'

import { useActionState } from 'react'
import { login } from './actions'

function LoginForm() {
  const [state, formAction, isPending] = useActionState(login, {})

  return (
    <form action={formAction}>
      <label>Email <input name="email" type="email" required defaultValue={state.email} /></label>
      {state.error && <p role="alert">{state.error}</p>}
      <button disabled={isPending}>
        {isPending ? 'Logging in...' : 'Login'}
      </button>
    </form>
  )
}
// Submits before JavaScript loads, because login is a Server Function
```

Reference: [useActionState](https://react.dev/reference/react/useActionState)
