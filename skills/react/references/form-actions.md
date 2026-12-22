---
title: Use Form Actions Instead of onSubmit
impact: HIGH
impactDescription: pending state and error handling without manual code, progressive enhancement with Server Functions
tags: form, actions, progressive-enhancement, mutation
---

## Use Form Actions Instead of onSubmit

Pass a function to the form's `action` prop. React runs it in a Transition, tracks the pending state, sends thrown errors to the nearest error boundary, and resets uncontrolled fields when the action returns. When the action is a Server Function, the form also submits before JavaScript loads. A form library that validates in the browser first, such as React Hook Form, keeps its own `onSubmit` and dispatches the action inside `startTransition` (see the `react-hook-form` skill).

**Incorrect (`onSubmit` requires JavaScript and manual pending state):**

```typescript
'use client'

function ContactForm() {
  async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    await sendMessage(formData)
  }

  return (
    <form onSubmit={handleSubmit}>
      <input name="email" type="email" />
      <textarea name="message" />
      <button type="submit">Send</button>
    </form>
  )
}
```

**Correct (form action):**

```typescript
// With Server Action
import { sendMessage } from './actions'

function ContactForm() {
  return (
    <form action={sendMessage}>
      <label>Email <input name="email" type="email" required /></label>
      <label>Message <textarea name="message" required /></label>
      <button type="submit">Send</button>
    </form>
  )
}
// Works without JS - progressive enhancement

// actions.ts
'use server'

import { redirect } from 'next/navigation'  // or your framework's redirect

export async function sendMessage(formData: FormData) {
  // Anyone can call this endpoint, so check the input: see form-validation
  const { email, message } = contactSchema.parse(Object.fromEntries(formData))

  await db.messages.create({ data: { email, message } })
  redirect('/thank-you')
}
```

**With client-side action (needs JavaScript):**

```typescript
'use client'

function SearchForm() {
  async function search(formData: FormData) {
    const query = String(formData.get('query'))
    router.push(`/search?q=${encodeURIComponent(query)}`)
  }

  return (
    <form action={search}>
      <label>Search <input name="query" /></label>
      <button>Search</button>
    </form>
  )
}
```
