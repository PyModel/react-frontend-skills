---
title: Fetch at Server Component Level
impact: MEDIUM-HIGH
impactDescription: the data is in the first response, and the query code is not in the browser bundle
tags: query, server-components, rsc, next.js
---

## Fetch at Server Component Level

In an app with Server Components, the page or a server component of the feature loads the data. The client component gets it as props and contains only the interaction.

**Incorrect (the request starts after the JavaScript has loaded):**

```typescript
'use client'

export function PostPage({ postId }: { postId: string }) {
  const [post, setPost] = useState<Post | null>(null)

  useEffect(() => {
    getPost(postId).then(setPost)
  }, [postId])

  return post ? <PostContent post={post} /> : <PostSkeleton />
}
```

**Correct (the page loads, the feature renders):**

```typescript
// src/app/posts/[id]/page.tsx
import { getPost } from '@/features/post/server'

type Props = { params: Promise<{ id: string }> }

export default function PostPage({ params }: Props) {
  return (
    <Suspense fallback={<PostSkeleton />}>
      <PostArticle params={params} />
    </Suspense>
  )
}

async function PostArticle({ params }: Props) {
  const { id } = await params
  const post = await getPost(id)

  return (
    <article>
      <h1>{post.title}</h1>
      <p>{post.content}</p>
      <LikeButton postId={post.id} initialLikes={post.likes} />
    </article>
  )
}
```

```typescript
// src/features/post/components/like-button.tsx
'use client'

// likePost is a Server Action: it checks the user and returns the new number
export function LikeButton({ postId, initialLikes }: { postId: string; initialLikes: number }) {
  const [likes, like, isPending] = useActionState(() => likePost(postId), initialLikes)

  return (
    <form action={like}>
      <button disabled={isPending}>{likes} likes</button>
    </form>
  )
}
```

- Await `params` below `<Suspense>`, as above. With Cache Components, a page that awaits it at the top fails `next build`, unless `generateStaticParams` returns values.
- Put `import 'server-only'` in the modules with database code. The build then fails if a client component imports one.
- Export them from a separate entry, `features/post/server.ts`, not from the index that client components use.
- Pass only the fields that the client component needs. Props are visible in the browser.

Reference: [Next.js - fetching data](https://nextjs.org/docs/app/getting-started/fetching-data) · [Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)
