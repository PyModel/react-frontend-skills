---
title: Use useFormStatus for Submit Button State
impact: MEDIUM-HIGH
impactDescription: pending state in a shared button, prevents double submission
tags: form, useFormStatus, pending, button
---

## Use useFormStatus for Submit Button State

`useFormStatus` reads the pending state of the parent form. Use it for submit buttons to show loading state and prevent double submission.

**Incorrect (no pending state):**

```typescript
function ContactForm() {
  return (
    <form action={sendMessage}>
      <input name="email" />
      <button type="submit">Send</button>
      {/* No feedback during submission */}
    </form>
  )
}
```

**Correct (useFormStatus in child component):**

```typescript
import { useFormStatus } from 'react-dom'

function SubmitButton({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus()

  return (
    <button type="submit" disabled={pending}>
      {pending ? 'Sending...' : children}
    </button>
  )
}

function ContactForm() {
  return (
    <form action={sendMessage}>
      <label>Email <input name="email" type="email" required /></label>
      <label>Message <textarea name="message" required /></label>
      <SubmitButton>Send Message</SubmitButton>
    </form>
  )
}
```

**Important:** Call `useFormStatus` in a component that is rendered inside the `<form>`. It does not see a form that its own component returns.

**With the submitted data:**

```typescript
function FormStatus() {
  const { pending, data } = useFormStatus()

  if (!pending) return null

  return (
    <p role="status">
      Submitting {String(data.get('email'))}...
    </p>
  )
}
```
