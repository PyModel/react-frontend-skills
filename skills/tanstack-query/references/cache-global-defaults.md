---
title: Configure Global Defaults Appropriately
impact: HIGH
impactDescription: prevents per-query repetition, establishes sensible baselines
tags: cache, defaults, QueryClient, configuration
---

## Configure Global Defaults Appropriately

TanStack Query's defaults prefer freshness: with `staleTime: 0` a query refetches each time a component that uses it mounts, on window focus and on reconnect. Set the defaults that match your data once, then override per query.

**Incorrect (every query repeats the same overrides):**

```typescript
const queryClient = new QueryClient()

const { data } = useQuery({
  queryKey: ['users'],
  queryFn: fetchUsers,
  staleTime: 5 * 60 * 1000,
  retry: 2,
})
```

**Correct (sensible global defaults):**

```typescript
// Set only what differs from the library defaults: gcTime is 5 minutes,
// stale data refetches on focus and reconnect, and mutations do not retry
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000, // Fresh for 1 minute
      retry: 1,             // Applies on the server too. Default: 3 in the browser, 0 there
    },
  },
})

// Inherits staleTime and retry
const { data } = useQuery({
  queryKey: ['users'],
  queryFn: fetchUsers,
})

// Override only when needed
const { data: config } = useQuery({
  queryKey: ['appConfig'],
  queryFn: fetchConfig,
  staleTime: Infinity, // Stale only after an invalidation
})
```

`refetchOnWindowFocus: 'always'` and `refetchOnReconnect: 'always'` ignore `staleTime` and refetch fresh data too. Do not use them as global defaults.

**In tests, create a client per test without retries:**

```typescript
// With the default retries a failing query stays pending for 7 seconds and the test times out
const createTestClient = () => new QueryClient({ defaultOptions: { queries: { retry: false } } })
```

Reference: [Important Defaults](https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults)
