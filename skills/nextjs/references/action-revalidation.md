---
title: Revalidate Cache After Mutations
impact: MEDIUM
impactDescription: the user sees their own write instead of the cached value
tags: action, revalidation, cache, mutation
---

## Revalidate Cache After Mutations

After a write, tell Next.js which data changed. Choose by how the page reads that data:

| The data is | Call in the Server Action |
| --- | --- |
| Cached with a tag, and this user must see the write now | `updateTag('posts')` |
| Cached with a tag, and a short delay is fine | `revalidateTag('posts', 'max')` |
| Cached without a tag, on a known page | `revalidatePath('/posts')` |
| Not cached | `refresh()` |

**Incorrect (the cached list still shows the deleted post):**

```ts
'use server'

import { redirect } from 'next/navigation'

export async function deletePost(postId: string) {
  await requirePostOwner(postId)
  await db.posts.delete({ where: { id: postId } })
  redirect('/posts')
}
```

**Correct (expire the tags, then redirect):**

```ts
'use server'

import { updateTag } from 'next/cache'
import { redirect } from 'next/navigation'

export async function deletePost(postId: string) {
  await requirePostOwner(postId)
  await db.posts.delete({ where: { id: postId } })

  updateTag('posts')
  updateTag(`post-${postId}`)
  redirect('/posts') // throws, so call it last
}
```

- `updateTag`, `revalidatePath` and `refresh` also send the updated UI of the current page in the action response. `revalidateTag(tag, 'max')` does not.
- `updateTag` and `refresh` throw outside a Server Action. In a Route Handler or webhook use `revalidateTag(tag, 'max')`, or `{ expire: 0 }` when the old data must not be served again.

Reference: [Revalidating](https://nextjs.org/docs/app/getting-started/revalidating) · [How revalidation works](https://nextjs.org/docs/app/guides/how-revalidation-works)
