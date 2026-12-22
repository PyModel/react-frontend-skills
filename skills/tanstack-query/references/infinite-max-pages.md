---
title: Limit Infinite Query Pages with maxPages
impact: MEDIUM
impactDescription: bounds the cached pages and the requests of a refetch
tags: infinite, maxPages, memory, pagination
---

## Limit Infinite Query Pages with maxPages

Without `maxPages`, an infinite query keeps every page that the user loads, and a refetch requests all of them again, one after the other. Set `maxPages` for feeds without a natural end.

**Incorrect (pages and refetch requests grow without a limit):**

```typescript
const { data, fetchNextPage } = useInfiniteQuery({
  queryKey: ['posts'],
  queryFn: ({ pageParam }) => fetchPosts(pageParam),
  initialPageParam: 0,
  getNextPageParam: (lastPage) => lastPage.nextCursor,
})

// User scrolls through 100 pages:
// - 100 pages in memory
// - A refetch sends 100 sequential requests
```

**Correct (bounded with maxPages):**

```tsx
function PostsList() {
  const { data, fetchNextPage, hasNextPage, fetchPreviousPage, hasPreviousPage } = useInfiniteQuery({
    queryKey: ['posts'],
    queryFn: ({ pageParam }) => fetchPosts(pageParam),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    getPreviousPageParam: (firstPage) => firstPage.prevCursor, // Loads evicted pages again
    maxPages: 5, // A refetch sends at most 5 requests
  })

  return (
    <div>
      {hasPreviousPage && <button onClick={() => fetchPreviousPage()}>Load earlier posts</button>}
      {data?.pages.flatMap((page) => page.items).map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
      {hasNextPage && <button onClick={() => fetchNextPage()}>Load more posts</button>}
    </div>
  )
}
```

When a new page exceeds the limit, the page at the other end is removed. Without `getPreviousPageParam` the user cannot scroll back to it. Keep enough pages to fill the screen in both directions.

Reference: [Infinite Queries](https://tanstack.com/query/latest/docs/framework/react/guides/infinite-queries)
