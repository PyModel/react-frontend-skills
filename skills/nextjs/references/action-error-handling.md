---
title: Handle Server Action Errors Gracefully
impact: MEDIUM-HIGH
impactDescription: keeps the form and the typed text on screen when a submission fails
tags: action, error-handling, validation, useActionState
---

## Handle Server Action Errors Gracefully

Return expected failures, such as invalid input, from the action and render them with `useActionState`. An error thrown in a form action goes to the nearest error boundary, which replaces the form and everything the user typed.

**Incorrect (a short title replaces the page with the error UI):**

```ts
'use server'

export async function createPost(formData: FormData) {
  const title = String(formData.get('title') ?? '')
  if (title.length < 3) throw new Error('Title is too short')
  await db.posts.create({ data: { title } })
}
```

**Correct (returns the error and the submitted value):**

```tsx
// app/posts/actions.ts
'use server'

import { updateTag } from 'next/cache'
import { redirect } from 'next/navigation'

export type PostFormState = { title: string; error?: string }

export async function createPost(
  _previous: PostFormState,
  formData: FormData
): Promise<PostFormState> {
  const user = await requireUser()
  const title = String(formData.get('title') ?? '')

  if (title.trim().length < 3) {
    return { title, error: 'Title must have at least 3 characters' }
  }

  const post = await db.posts.create({ data: { title, authorId: user.id } })

  updateTag('posts')
  redirect(`/posts/${post.id}`)
}

// app/posts/new/post-form.tsx
'use client'

import { useActionState } from 'react'

export function PostForm() {
  const [state, formAction, isPending] = useActionState(createPost, { title: '' })

  return (
    <form action={formAction}>
      <label>
        Title
        <input name="title" defaultValue={state.title} aria-invalid={!!state.error} />
      </label>
      {state.error && <p role="alert">{state.error}</p>}
      <button disabled={isPending}>{isPending ? 'Creating…' : 'Create'}</button>
    </form>
  )
}
```

- React resets the form after the action finishes, also when it returns an error. Return the submitted values and pass them as `defaultValue`.
- Let unexpected errors throw, so the error boundary and your logs see them. In production the client receives a generic message.
- `redirect()` works by throwing. Call it outside `try/catch`.

Reference: [Error handling](https://nextjs.org/docs/app/getting-started/error-handling) · [useActionState](https://react.dev/reference/react/useActionState)
