---
title: Prefetch Infinite Lists with queryClient.infiniteQuery
impact: MEDIUM
impactDescription: one shared options object for loaders, prefetches and components
tags: prefetch, infinite, infiniteQuery, pagination
---

## Prefetch Infinite Lists with queryClient.infiniteQuery

`queryClient.infiniteQuery(options)` fetches an infinite query imperatively and resolves with `InfiniteData`. One method covers three cases:

| Goal | Call |
|---|---|
| Fetch and await | `infiniteQuery(o)` |
| Best-effort prefetch (never throws) | `infiniteQuery(o).catch(noop)` |
| Use cached data if present, otherwise fetch | `infiniteQuery({ ...o, staleTime: 'static' })` |

Single queries work the same way with `queryClient.query()` (see `prefetch-on-hover`).

**Incorrect (loader omits getNextPageParam and duplicates the component's options):**

```typescript
// Type error: getNextPageParam is missing
await queryClient.infiniteQuery({
  queryKey: ['feed'],
  queryFn: ({ pageParam }) => fetchFeed(pageParam),
  initialPageParam: null,
})

// elsewhere: a second copy that can drift from the first
useInfiniteQuery({
  queryKey: ['feed'],
  queryFn: ({ pageParam }) => fetchFeed(pageParam),
  initialPageParam: null,
  getNextPageParam: (lastPage) => lastPage.nextCursor,
})
```

**Correct (shared options, infiniteQuery):**

```typescript
import { infiniteQueryOptions, noop } from '@tanstack/react-query'

export const feedQueryOptions = infiniteQueryOptions({
  queryKey: ['feed'],
  queryFn: ({ pageParam }) => fetchFeed(pageParam),
  initialPageParam: null as string | null, // required
  getNextPageParam: (lastPage) => lastPage.nextCursor,
})

// Best-effort prefetch (hover, route loader): never throws
void queryClient.infiniteQuery(feedQueryOptions).catch(noop)

// Preload the first three pages
await queryClient.infiniteQuery({ ...feedQueryOptions, pages: 3 }).catch(noop)

// Use cached data if present, otherwise fetch
const feed = await queryClient.infiniteQuery({ ...feedQueryOptions, staleTime: 'static' })
```

The component then reads the same cache entry with `useInfiniteQuery(feedQueryOptions)`.

**Notes:**
- `getNextPageParam` is required even without `pages`: a stale query can refetch several cached pages and computes their page params with it. Shared `infiniteQueryOptions` supply it.
- An imperative call does not retry unless its options or the client defaults set `retry`. Without `.catch(noop)`, a failed fetch rejects.
- `select` changes only the returned value; the cache keeps the raw pages.
- Observer options such as `enabled`, `placeholderData` and `throwOnError` have no effect here: shared options with `enabled: false` still fetch.

Reference: [QueryClient reference](https://tanstack.com/query/latest/docs/framework/react/reference/classes/QueryClient)
