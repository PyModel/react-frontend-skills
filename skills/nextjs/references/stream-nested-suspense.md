---
title: Nest Suspense for Progressive Disclosure
impact: LOW-MEDIUM
impactDescription: secondary content never appears before the content it belongs to
tags: stream, suspense, nested, progressive
---

## Nest Suspense for Progressive Disclosure

Sibling boundaries reveal in whatever order their data arrives. Nest a boundary inside another when its content makes sense only after the outer content is visible. Nesting changes the order in which content appears, not when the requests start.

**Incorrect (comments can appear above a post that is still a skeleton):**

```tsx
export default function PostPage() {
  return (
    <>
      <Suspense fallback={<PostSkeleton />}>
        <PostBody />
      </Suspense>
      <Suspense fallback={<CommentsSkeleton />}>
        <Comments />
      </Suspense>
    </>
  )
}
```

**Correct (post first, then comments):**

```tsx
export default function PostPage() {
  return (
    <Suspense fallback={<PostSkeleton />}>
      <PostBody />

      {/* Revealed only after PostBody is ready */}
      <Suspense fallback={<CommentsSkeleton />}>
        <Comments />
      </Suspense>
    </Suspense>
  )
}
```

Keep independent sections, such as dashboard widgets, as siblings (see [stream-suspense-boundaries](stream-suspense-boundaries.md)). Do not nest a fast section inside a slow one: it stays hidden until the slow one is ready.

Reference: [Revealing nested content as it loads](https://react.dev/reference/react/Suspense#revealing-nested-content-as-it-loads)
