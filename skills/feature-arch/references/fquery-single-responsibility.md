---
title: Keep Query Functions Single-Purpose
impact: MEDIUM
impactDescription: a new relation adds one function, not one for each combination
tags: query, single-responsibility, data-fetching, api
---

## Keep Query Functions Single-Purpose

One function loads one kind of data. Load related data with its own function from its own feature, and combine the results in the page.

**Incorrect (a function for each combination):**

```typescript
// src/features/post/api/
export declare function getPost(id: string): Promise<Post>
export declare function getPostWithComments(id: string): Promise<Post & { comments: PostComment[] }>
export declare function getPostWithAuthor(id: string): Promise<Post & { author: User }>
export declare function getPostWithCommentsAndAuthor(id: string): Promise<Post & { comments: PostComment[]; author: User }>
```

**Correct (one function for each kind, combined in the page):**

```typescript
// src/app/posts/[id]/page.tsx
import { getComments } from '@/features/comment/server'
import { getPost } from '@/features/post/server'

type Props = { params: Promise<{ id: string }> }

export default function PostPage({ params }: Props) {
  return (
    <Suspense fallback={<PostSkeleton />}>
      <PostWithComments params={params} />
    </Suspense>
  )
}

async function PostWithComments({ params }: Props) {
  const { id } = await params
  const [post, comments] = await Promise.all([getPost(id), getComments(id)])

  return (
    <PostContent post={post}>
      <CommentList comments={comments} />
    </PostContent>
  )
}
```

**When a join is better:** a list that shows related data for each row (see `fquery-avoid-n-plus-one`), a filter or sort by a related field, or data that must be from one transaction. Name the function for its use, for example `getPostList`.

Reference: [Robin Wieruch - React feature architecture](https://www.robinwieruch.de/react-feature-architecture/)
