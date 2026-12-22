---
title: Handle Infinite Query Loading States Correctly
impact: MEDIUM
impactDescription: prevents UI glitches, shows appropriate feedback
tags: infinite, loading, isFetchingNextPage, isPending, isRefetching
---

## Handle Infinite Query Loading States Correctly

Infinite queries have three loading states: initial load, next page, and background refetch. Using the wrong flag puts a spinner in the wrong place. In the examples, `postsQuery` is the result of `infiniteQueryOptions`.

**Incorrect (the list disappears on each new page and each refetch):**

```tsx
function PostsList() {
  const { data, isFetching, fetchNextPage } = useInfiniteQuery(postsQuery)

  // isFetching is true for the initial load, the next page and a background refetch
  if (isFetching) return <FullPageSpinner />

  return (
    <div>
      {data?.pages.flatMap((page) => page.items).map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
      <button onClick={() => fetchNextPage()}>Load More</button>
    </div>
  )
}
```

**Correct (distinct loading states):**

```tsx
function PostsList() {
  const {
    data,
    error,
    isPending,           // No data yet
    isLoadingError,      // The initial load failed
    isFetchNextPageError,
    isFetchingNextPage,
    isRefetching,        // Background refetch only
    isFetching,          // Any of the above requests
    hasNextPage,
    fetchNextPage,
  } = useInfiniteQuery(postsQuery)

  if (isPending) return <FullPageSpinner />
  if (isLoadingError) return <p role="alert">{error.message}</p>

  return (
    <div>
      {isRefetching && <RefreshSpinner />}

      {data.pages.flatMap((page) => page.items).map((post) => (
        <PostCard key={post.id} post={post} />
      ))}

      {isFetchNextPageError && <p role="alert">Could not load more posts.</p>}
      {hasNextPage ? (
        // Disabled during a refetch too: fetchNextPage cancels it
        <button onClick={() => fetchNextPage()} disabled={isFetching}>
          {isFetchingNextPage ? 'Loading...' : 'Load More'}
        </button>
      ) : (
        <p>No more posts</p>
      )}
    </div>
  )
}
```

**Loading state summary:**

| State | Initial Load | Fetch Next | Background Refetch |
|-------|--------------|------------|-------------------|
| isPending | ✓ | ✗ | ✗ |
| isFetchingNextPage | ✗ | ✓ | ✗ |
| isRefetching | ✗ | ✗ | ✓ |
| isFetching | ✓ | ✓ | ✓ |

Reference: [Infinite Queries](https://tanstack.com/query/latest/docs/framework/react/guides/infinite-queries)
