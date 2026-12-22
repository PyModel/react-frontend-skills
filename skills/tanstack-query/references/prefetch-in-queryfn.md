---
title: Start Follow-Up Prefetches When Their Keys Become Known
impact: MEDIUM
impactDescription: follow-up requests start before their components mount
tags: prefetch, queryFn, parallel, dependent
---

## Start Follow-Up Prefetches When Their Keys Become Known

A truly dependent query cannot start before its prerequisite returns. If the first response reveals follow-up keys and those resources are very likely to render, start best-effort prefetches immediately after that response rather than waiting for child components to mount. The gain is largest when the child is a lazy component, because its code must load first.

**Incorrect (each graph request waits until its component has loaded and mounted):**

```tsx
const GraphWidget = lazy(() => import('./GraphWidget')) // Calls useQuery for its graph

function Feed() {
  const { data: feed } = useQuery({
    queryKey: ['feed'],
    queryFn: getFeed,
  })

  return (
    <div>
      {feed?.map((item) =>
        item.type === 'GRAPH'
          ? <GraphWidget id={item.id} key={item.id} />
          : <TextWidget item={item} key={item.id} />
      )}
    </div>
  )
}
```

**Correct (prefetch in queryFn):**

```tsx
import { noop, queryOptions, useQuery } from '@tanstack/react-query'

// GraphWidget calls useQuery(graphQuery(id))
export const graphQuery = (id: string) =>
  queryOptions({
    queryKey: ['graph', id],
    queryFn: () => getGraphData(id),
    staleTime: 60_000, // Without it, a finished prefetch is fetched again on mount
  })

function useFeed() {
  return useQuery({
    queryKey: ['feed'],
    queryFn: async ({ client }) => {
      const feed = await getFeed()

      for (const item of feed) {
        // Not awaited, and errors are ignored: a graph must not delay or fail the feed
        if (item.type === 'GRAPH') void client.query(graphQuery(item.id)).catch(noop)
      }

      return feed
    },
  })
}
```

The graph requests still begin only after `getFeed()` resolves. Avoid prefetching a large fan-out speculatively. Prefer a flattened backend response or a route-level prefetch when they can provide the keys earlier.

When a route already knows the key, prefetch before rendering instead of coupling the side effect to another query function:

```typescript
await queryClient.query(graphQuery(graphId)).catch(noop)
```

Reference: [TanStack Query prefetching](https://tanstack.com/query/latest/docs/framework/react/guides/prefetching)
