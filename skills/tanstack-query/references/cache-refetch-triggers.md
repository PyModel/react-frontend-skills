---
title: Control Automatic Refetch Triggers
impact: MEDIUM
impactDescription: prevents unexpected refetches, saves bandwidth
tags: cache, refetch, windowFocus, reconnect, mount
---

## Control Automatic Refetch Triggers

TanStack Query refetches stale queries on window focus, reconnect, and component mount. Because `staleTime` is 0 by default, all data is stale at once. Raise `staleTime` first: it controls all three triggers. Switch a single trigger off only when stale data must not refetch on that event.

**Default behavior (often surprising):**

```typescript
// With staleTime 0, this query refetches when:
// 1. The window regains focus (user switches tabs back)
// 2. The network reconnects
// 3. Another component that uses it mounts
const { data } = useQuery({
  queryKey: ['heavyReport'],
  queryFn: fetchHeavyReport, // Takes 10 seconds, 5MB response
})
```

**Controlled refetching:**

```typescript
// Expensive query - no automatic refetch for 30 minutes, and never on focus
const { data: report } = useQuery({
  queryKey: ['heavyReport'],
  queryFn: fetchHeavyReport,
  staleTime: 30 * 60 * 1000,
  gcTime: 30 * 60 * 1000, // The default deletes it 5 minutes after the last use
  refetchOnWindowFocus: false,
})

// Near real-time data
const { data: notifications } = useQuery({
  queryKey: ['notifications'],
  queryFn: fetchNotifications,
  refetchOnWindowFocus: 'always', // Refetch even if fresh
  refetchInterval: 30_000,         // Poll every 30 seconds while the tab is visible
})

// User-specific data - refetch on focus if stale
const { data: user } = useQuery({
  queryKey: ['currentUser'],
  queryFn: fetchCurrentUser,
  staleTime: 60_000, // Default trigger: refetch on focus when older than 1 minute
})
```

**Poll until a job finishes:**

```typescript
const { data: job } = useQuery({
  queryKey: ['job', jobId],
  queryFn: () => fetchJob(jobId),
  // The function receives the query and returns the interval, or false to stop
  refetchInterval: (query) => (query.state.data?.status === 'done' ? false : 2000),
})
```

Reference: [Window Focus Refetching](https://tanstack.com/query/latest/docs/framework/react/guides/window-focus-refetching)
