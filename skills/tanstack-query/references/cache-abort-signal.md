---
title: Pass the Abort Signal to the Request
impact: MEDIUM
impactDescription: stops requests whose result nobody needs
tags: cache, AbortSignal, cancellation, fetch, search
---

## Pass the Abort Signal to the Request

TanStack Query aborts the `signal` of a query function when the last component that uses the query unmounts or moves to another key, and when you call `cancelQueries`. A request that does not receive the signal runs to the end.

**Incorrect (every keystroke leaves a request running):**

```typescript
const { data } = useQuery({
  queryKey: ['search', term],
  queryFn: async (): Promise<User[]> => {
    const response = await fetch(`/api/search?q=${encodeURIComponent(term)}`)
    if (!response.ok) throw new Error(`Search failed: ${response.status}`)
    return response.json()
  },
})
```

**Correct (the request for the old term is aborted):**

```typescript
const { data } = useQuery({
  queryKey: ['search', term],
  queryFn: async ({ signal }): Promise<User[]> => {
    const response = await fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal })
    if (!response.ok) throw new Error(`Search failed: ${response.status}`)
    return response.json()
  },
})
```

- An aborted query goes back to its previous state, so nothing is cached. Omit the signal for a slow request whose result is worth keeping after the user leaves.
- `useSuspenseQuery`, `useSuspenseQueries` and `useSuspenseInfiniteQuery` do not abort a first load when the user leaves.

Reference: [Query Cancellation](https://tanstack.com/query/latest/docs/framework/react/guides/query-cancellation)
