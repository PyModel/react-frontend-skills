---
title: Use revalidatePath for Route-Level Cache Invalidation
impact: HIGH
impactDescription: shows the write on a page that would otherwise serve cached data
tags: cache, revalidate-path, invalidation, server-actions
---

## Use revalidatePath for Route-Level Cache Invalidation

Use `revalidatePath` to invalidate one page or layout. It does not touch other pages that show the same data; use tags for those (see [cache-revalidate-tag](cache-revalidate-tag.md)).

**Incorrect (forgetting to revalidate after mutation):**

```typescript
'use server'

export async function createPost(formData: FormData) {
  const title = formData.get('title') as string
  const content = formData.get('content') as string

  await db.posts.create({ data: { title, content } })

  // User doesn't see new post until cache expires!
}
```

**Correct (revalidating after mutation):**

```typescript
'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createPost(formData: FormData) {
  const title = formData.get('title') as string
  const content = formData.get('content') as string

  const post = await db.posts.create({ data: { title, content } })

  revalidatePath('/posts')  // Invalidate posts list
  redirect(`/posts/${post.id}`)  // Navigate to new post
}
```

**Path patterns:**

```typescript
// One URL: a literal path, no type
revalidatePath('/posts')

// Every page of a dynamic route: the file path plus a required type.
// Without the type, a path with [slug] has no effect.
revalidatePath('/posts/[slug]', 'page')

// With a type, include route groups from the file path
revalidatePath('/(shop)/product/[slug]', 'page')

// Layout and all child routes
revalidatePath('/dashboard', 'layout')

// Entire app (use sparingly)
revalidatePath('/', 'layout')
```

**Note:** Call `redirect` after `revalidatePath`. `redirect` throws, so code after it does not run.

Reference: [revalidatePath](https://nextjs.org/docs/app/api-reference/functions/revalidatePath)
