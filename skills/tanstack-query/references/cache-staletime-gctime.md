---
title: Understand staleTime vs gcTime
impact: CRITICAL
impactDescription: prevents unnecessary refetches and memory issues
tags: cache, staleTime, gcTime, configuration, fundamentals
---

## Understand staleTime vs gcTime

`staleTime` decides when data refetches. `gcTime` decides when unused data is deleted. Confusing them causes excessive refetching or lost cache entries.

**staleTime**: How long data stays "fresh." Fresh data does not refetch on mount, focus or reconnect.

**gcTime**: How long *unused* queries stay in memory before garbage collection. The timer starts when the last component that uses the query unmounts.

**Incorrect (every mount refetches data that has not changed):**

```typescript
// staleTime defaults to 0 - data is immediately stale
const { data } = useQuery({
  queryKey: ['user', userId],
  queryFn: () => fetchUser(userId),
  // staleTime: 0 (default) - every component mount triggers refetch
})

// User navigates away and back - unnecessary refetch!
// Another component mounts with same key - another refetch!
```

**Correct (appropriate staleTime for use case):**

```typescript
// Static data - rarely changes
const { data: config } = useQuery({
  queryKey: ['appConfig'],
  queryFn: fetchConfig,
  staleTime: Infinity, // Stale only after an invalidation; 'static' ignores that too
  gcTime: Infinity,    // Otherwise deleted 5 minutes after the last use, and fetched again
})

// User data - may change, but not every second
const { data: user } = useQuery({
  queryKey: ['user', userId],
  queryFn: () => fetchUser(userId),
  staleTime: 5 * 60 * 1000, // Fresh for 5 minutes
})

// Near real-time data
const { data: notifications } = useQuery({
  queryKey: ['notifications'],
  queryFn: fetchNotifications,
  staleTime: 0, // Always refetch on focus/mount (default)
  refetchInterval: 30_000, // Also poll every 30s
})
```

**Common mistake - gcTime less than staleTime:**

```typescript
// Problematic: 5 minutes after unmount the data is deleted, although it is still fresh
const { data } = useQuery({
  queryKey: ['users'],
  queryFn: fetchUsers,
  staleTime: 10 * 60 * 1000, // 10 minutes
  gcTime: 5 * 60 * 1000,     // 5 minutes (default)
})
```

**Rule of thumb:** keep `gcTime >= staleTime`, so that fresh data is still there when the user comes back.

Reference: [Important Defaults](https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults)
