---
title: Flatten Pages for Rendering
impact: MEDIUM
impactDescription: simplifies component logic, enables virtualization
tags: infinite, pages, select, flatMap, rendering
---

## Flatten Pages for Rendering

`useInfiniteQuery` returns data as `{ pages, pageParams }`. Flatten the pages to a single array with `select`, so that lists and virtualizers can use one index.

**Incorrect (nested wrappers, and a page index is not a row index):**

```tsx
function PostsList() {
  const { data } = useInfiniteQuery({
    queryKey: ['posts'],
    queryFn: ({ pageParam }) => fetchPosts(pageParam),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
  })

  return (
    <div>
      {data?.pages.map((page, pageIndex) => (
        <div key={pageIndex}>
          {page.items.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      ))}
    </div>
  )
}
```

**Correct (flattened array):**

```tsx
// select is defined once, so it runs only when the pages change
const flatPostsQuery = infiniteQueryOptions({
  queryKey: ['posts'],
  queryFn: ({ pageParam }) => fetchPosts(pageParam),
  initialPageParam: 0,
  getNextPageParam: (lastPage) => lastPage.nextCursor,
  select: (data) => data.pages.flatMap((page) => page.items),
})

function PostsList() {
  const { data: posts = [] } = useInfiniteQuery(flatPostsQuery)

  return (
    <div>
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  )
}
```

**With virtualization:**

```tsx
import { useVirtualizer } from '@tanstack/react-virtual'

function VirtualizedPostsList() {
  const { data: posts = [], fetchNextPage, hasNextPage, isFetching, isFetchNextPageError } =
    useInfiniteQuery(flatPostsQuery)
  const parentRef = useRef<HTMLDivElement>(null)
  const virtualizer = useVirtualizer({
    count: hasNextPage ? posts.length + 1 : posts.length, // One extra row for the loader
    getScrollElement: () => parentRef.current,
    estimateSize: () => 100,
  })
  const rows = virtualizer.getVirtualItems()
  const lastIndex = rows.at(-1)?.index ?? -1

  useEffect(() => {
    // isFetching: fetchNextPage during a refetch cancels that refetch
    // isFetchNextPageError: without this check a failing page is requested forever
    if (lastIndex >= posts.length - 1 && hasNextPage && !isFetching && !isFetchNextPageError) {
      fetchNextPage()
    }
  }, [lastIndex, posts.length, hasNextPage, isFetching, isFetchNextPageError, fetchNextPage])

  return (
    <div ref={parentRef} style={{ height: 500, overflow: 'auto' }}>
      <div style={{ height: virtualizer.getTotalSize(), position: 'relative' }}>
        {rows.map((row) => {
          const post = posts[row.index]
          return (
            <div
              key={post?.id ?? 'loader'}
              style={{ position: 'absolute', top: 0, width: '100%', height: row.size, transform: `translateY(${row.start}px)` }}
            >
              {post && <PostCard post={post} />}
              {!post && !isFetchNextPageError && 'Loading more...'}
              {!post && isFetchNextPageError && <button onClick={() => fetchNextPage()}>Could not load more. Retry</button>}
            </div>
          )
        })}
      </div>
    </div>
  )
}
```
