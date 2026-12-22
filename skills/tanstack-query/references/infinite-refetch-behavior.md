---
title: Understand Infinite Query Refetch Behavior
impact: MEDIUM
impactDescription: prevents unexpected sequential refetches
tags: infinite, refetch, pages, behavior
---

## Understand Infinite Query Refetch Behavior

A refetch of an infinite query requests every cached page, one after the other, because each cursor comes from the page before it. This keeps the list free of gaps and duplicates, but it is slow with many pages.

**Default behavior (sequential refetch):**

```typescript
const { data, refetch } = useInfiniteQuery({
  queryKey: ['posts'],
  queryFn: ({ pageParam }) => fetchPosts(pageParam),
  initialPageParam: 0,
  getNextPageParam: (lastPage) => lastPage.nextCursor,
})

// User has loaded 20 pages, then window focus triggers a refetch:
// 20 requests, one after another
```

**Incorrect (replacing one page leaves gaps or duplicates):**

```typescript
const refreshLatest = async () => {
  const firstPage = await fetchPosts(0)
  // The other pages still start at the old cursors: rows pushed out of page 1 are lost
  queryClient.setQueryData<InfiniteData<PostPage, number>>(['posts'], (old) =>
    old && { ...old, pages: [firstPage, ...old.pages.slice(1)] }
  )
}
```

**Correct (keep the first page only, then refetch it):**

```typescript
const refreshLatest = () => {
  queryClient.setQueryData<InfiniteData<PostPage, number>>(['posts'], (old) =>
    old && { pages: old.pages.slice(0, 1), pageParams: old.pageParams.slice(0, 1) }
  )
  return queryClient.invalidateQueries({ queryKey: ['posts'] }) // One request
}
```

**Fewer refetches:**
- Set `staleTime`. Fresh data does not refetch on mount, focus or reconnect.
- Set `maxPages` to limit the number of requests (see `infinite-max-pages`).

Reference: [Infinite Queries](https://tanstack.com/query/latest/docs/framework/react/guides/infinite-queries)
