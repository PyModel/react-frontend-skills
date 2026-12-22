---
title: Use Optimistic Updates for Instant Feedback
impact: MEDIUM
impactDescription: the UI changes on click instead of after the server round trip
tags: action, optimistic, useOptimistic, mutation
---

## Use Optimistic Updates for Instant Feedback

`useOptimistic` shows a temporary value while an action runs. When the action ends, React shows the base value again. The action must therefore update the base value, or the UI jumps back after a successful save.

**Incorrect (the like disappears again after a successful save):**

```tsx
// app/posts/actions.ts
'use server'

export async function likePost(postId: string) {
  await db.likes.create({ data: { postId } })
  // Nothing refreshes the `likes` prop
}

// app/posts/like-button.tsx
'use client'

export function LikeButton({ postId, likes }: { postId: string; likes: number }) {
  const [optimisticLikes, addLike] = useOptimistic(likes, (current, added: number) => current + added)

  async function like() {
    addLike(1)
    await likePost(postId)
  }

  return <form action={like}><button>{optimisticLikes}</button></form>
}
```

**Correct (the action refreshes the data, and a failure keeps the page):**

```tsx
// app/posts/actions.ts
'use server'

import { updateTag } from 'next/cache'

export async function likePost(postId: string): Promise<{ error?: string }> {
  const user = await requireUser()
  const saved = await saveLike(postId, user.id)
  if (!saved) return { error: 'Could not save your like' }

  updateTag(`post-${postId}`) // the response carries the new `likes` prop
  return {}
}

// app/posts/like-button.tsx
'use client'

import { useOptimistic, useState } from 'react'

export function LikeButton({ postId, likes }: { postId: string; likes: number }) {
  const [error, setError] = useState<string>()
  const [optimisticLikes, addLike] = useOptimistic(likes, (current, added: number) => current + added)

  async function like() {
    addLike(1)
    const result = await likePost(postId)
    setError(result.error)
  }

  return (
    <form action={like}>
      <button aria-label="Like">{optimisticLikes}</button>
      {error && <p role="alert">{error}</p>}
    </form>
  )
}
```

- If the page reads the count without a cache, call `refresh()` from `next/cache` instead of `updateTag`.
- Return expected failures. A thrown error reverts the value too, but it also replaces the UI with the nearest error boundary.
- Call the setter inside an action or `startTransition`. Outside one, React shows the value only briefly and warns.

Reference: [useOptimistic](https://react.dev/reference/react/useOptimistic)
