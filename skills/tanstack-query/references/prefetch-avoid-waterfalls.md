---
title: Avoid Request Waterfalls
impact: CRITICAL
impactDescription: requests run in parallel instead of one after the other
tags: prefetch, waterfalls, parallel, performance
---

## Avoid Request Waterfalls

A query starts when its component renders for the first time. When a parent renders its child only after its own data arrives, the child's request waits for the parent's request, and the latencies add up.

**Incorrect (the comments request starts only after the article arrives):**

```tsx
function Article({ id }: { id: string }) {
  const { data: article } = useQuery({
    queryKey: ['article', id],
    queryFn: () => fetchArticle(id),
  })

  if (!article) return <Skeleton />

  return (
    <>
      <ArticleContent article={article} />
      <Comments articleId={id} />
    </>
  )
}

function Comments({ articleId }: { articleId: string }) {
  const { data: comments } = useQuery({
    queryKey: ['comments', articleId],
    queryFn: () => fetchComments(articleId),
  })

  return comments ? <CommentList comments={comments} /> : <CommentsSkeleton />
}
```

**Correct (hoist both queries to the parent):**

```tsx
function Article({ id }: { id: string }) {
  // Both requests start on the first render
  const { data: article } = useQuery({
    queryKey: ['article', id],
    queryFn: () => fetchArticle(id),
  })
  const { data: comments } = useQuery({
    queryKey: ['comments', id],
    queryFn: () => fetchComments(id),
  })

  if (!article) return <Skeleton />

  return (
    <>
      <ArticleContent article={article} />
      {comments ? <CommentList comments={comments} /> : <CommentsSkeleton />}
    </>
  )
}
```

**Alternative (prefetch in the parent, read in the child):**

```tsx
const commentsQuery = (articleId: string) =>
  queryOptions({
    queryKey: ['comments', articleId],
    queryFn: () => fetchComments(articleId),
    staleTime: 60_000, // Without it, the child fetches again when it mounts
  })

function Article({ id }: { id: string }) {
  const { data: article } = useQuery({
    queryKey: ['article', id],
    queryFn: () => fetchArticle(id),
  })

  // Starts the request; the empty list means that its result never re-renders Article
  useQuery({ ...commentsQuery(id), notifyOnChangeProps: [] })

  if (!article) return <Skeleton />

  return (
    <>
      <ArticleContent article={article} />
      <Comments articleId={id} /> {/* Reads commentsQuery(articleId) */}
    </>
  )
}
```

With Suspense, call `usePrefetchQuery(commentsQuery(id))` before the component suspends instead.

Reference: [Request Waterfalls](https://tanstack.com/query/latest/docs/framework/react/guides/request-waterfalls)
