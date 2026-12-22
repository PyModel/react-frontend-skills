---
title: Show Pending States with useFormStatus
impact: MEDIUM-HIGH
impactDescription: shows that the click registered and blocks a second submission
tags: action, useFormStatus, pending, loading
---

## Show Pending States with useFormStatus

`useFormStatus` tells a component inside a `<form>` whether that form is being submitted. Use it for a reusable submit button. If the form already uses `useActionState`, use its `isPending` value instead.

**Incorrect (no feedback, and a second click submits again):**

```tsx
export default function NewPostPage() {
  return (
    <form action={createPost}>
      <input name="title" />
      <button type="submit">Create post</button>
    </form>
  )
}
```

**Correct (the button reads the status of its form):**

```tsx
// components/submit-button.tsx
'use client'

import { useFormStatus } from 'react-dom'

export function SubmitButton({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus()

  return (
    <button type="submit" disabled={pending}>
      {pending ? 'Saving…' : children}
    </button>
  )
}

// app/posts/new/page.tsx
export default function NewPostPage() {
  return (
    <form action={createPost}>
      <label>
        Title <input name="title" />
      </label>
      <SubmitButton>Create post</SubmitButton>
    </form>
  )
}
```

**Note:** Call `useFormStatus` in a child component of the form. In the component that renders the `<form>`, `pending` is always `false`.

Reference: [useFormStatus](https://react.dev/reference/react-dom/hooks/useFormStatus)
