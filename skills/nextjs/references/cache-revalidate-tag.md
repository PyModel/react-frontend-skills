---
title: Use revalidateTag with cacheLife Profiles
impact: HIGH
impactDescription: serves cached content while fresh data loads instead of blocking the next visitor
tags: cache, revalidate-tag, cache-life, invalidation
---

## Use revalidateTag with cacheLife Profiles

`revalidateTag(tag, profile)` marks tagged data as stale. The profile sets how long the stale value may still be served while a visit triggers the refresh. Use `'max'`, and use `updateTag()` in a Server Action when the current user must see their own write at once.

**Incorrect (single argument is deprecated, and the next visitor waits for the refresh):**

```typescript
'use server'

import { revalidateTag } from 'next/cache'

export async function publishPost(id: string) {
  await requirePostOwner(id)
  await db.posts.publish(id)
  revalidateTag('posts') // TypeScript error; expires the data immediately
}
```

**Correct (stale-while-revalidate):**

```typescript
'use server'

import { revalidateTag } from 'next/cache'

export async function publishPost(id: string) {
  await requirePostOwner(id)
  await db.posts.publish(id)
  revalidateTag('posts', 'max')
}
```

The second argument accepts any `cacheLife` profile name or an object, and only its `expire` value is read. In a Route Handler that must drop the data at once, for example a webhook for a deleted post, pass `{ expire: 0 }`; `updateTag` throws there.

**Tag the cached data first:**

```typescript
// lib/data.ts
import { cacheLife, cacheTag } from 'next/cache'

export async function getPosts() {
  'use cache'
  cacheLife('days')
  cacheTag('posts')

  return db.posts.findMany()
}
```

Data cached with `fetch` takes the tag through `next: { tags: ['posts'] }`.

Reference: [revalidateTag](https://nextjs.org/docs/app/api-reference/functions/revalidateTag)
