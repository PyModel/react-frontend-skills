---
title: Use Server Actions for Form Submissions
impact: MEDIUM-HIGH
impactDescription: the form works before hydration, and no API route or client fetch code is needed
tags: action, server-action, form, mutation
---

## Use Server Actions for Form Submissions

Pass a Server Action to `<form action>` instead of writing a route handler and a client `fetch`. Treat every action as a public POST endpoint: check the user and validate the input inside it. TypeScript does not protect it, because `FormData` values arrive from the network.

**Incorrect (client-only form, and the route accepts anything from anyone):**

```tsx
// app/api/posts/route.ts
export async function POST(request: Request) {
  const data = await request.json()
  return Response.json(await db.posts.create({ data }))
}

// app/posts/new/post-form.tsx
'use client'

export function PostForm() {
  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    await fetch('/api/posts', {
      method: 'POST',
      body: JSON.stringify(Object.fromEntries(formData)),
    })
  }

  return <form onSubmit={handleSubmit}>{/* fields */}</form>
}
```

**Correct (Server Action with its own checks):**

```tsx
// app/posts/actions.ts
'use server'

import { updateTag } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'

const PostInput = z.object({
  title: z.string().min(3),
  content: z.string(),
})

export async function createPost(formData: FormData) {
  const user = await requireUser()
  const input = PostInput.parse(Object.fromEntries(formData))

  const post = await db.posts.create({ data: { ...input, authorId: user.id } })

  updateTag('posts')
  redirect(`/posts/${post.id}`)
}

// app/posts/new/page.tsx
export default function NewPostPage() {
  return (
    <form action={createPost}>
      <label>
        Title <input name="title" required minLength={3} />
      </label>
      <label>
        Content <textarea name="content" />
      </label>
      <button type="submit">Create post</button>
    </form>
  )
}
```

A check in the page or in `proxy.ts` does not cover the action. `parse` may throw here, because `required` and `minLength` already stop a person who uses the form. When a person can submit invalid input, use `safeParse` and return the errors (see [action-error-handling](action-error-handling.md)). Keep Route Handlers for callers outside your app, such as webhooks.

Reference: [Mutating data](https://nextjs.org/docs/app/getting-started/mutating-data) · [Data security](https://nextjs.org/docs/app/guides/data-security)
