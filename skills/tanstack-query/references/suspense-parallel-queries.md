---
title: Combine Suspense Queries with useSuspenseQueries
impact: MEDIUM
impactDescription: prevents waterfall in suspense components
tags: suspense, useSuspenseQueries, parallel, waterfalls
---

## Combine Suspense Queries with useSuspenseQueries

Multiple `useSuspenseQuery` calls in one component create waterfalls—each suspends sequentially. Use `useSuspenseQueries` to fetch in parallel.

**Incorrect (each query waits for the one before it):**

```tsx
function Dashboard() {
  // First query suspends
  const { data: user } = useSuspenseQuery({
    queryKey: ['user'],
    queryFn: fetchCurrentUser,
  })

  // Only starts AFTER user query resolves!
  const { data: stats } = useSuspenseQuery({
    queryKey: ['stats'],
    queryFn: fetchStats,
  })

  // Third waterfall
  const { data: notifications } = useSuspenseQuery({
    queryKey: ['notifications'],
    queryFn: fetchNotifications,
  })

  return <Overview user={user} stats={stats} notifications={notifications} />
}
// Total time: the sum of the three requests
```

**Correct (parallel suspension):**

```tsx
function Dashboard() {
  const [
    { data: user },
    { data: stats },
    { data: notifications },
  ] = useSuspenseQueries({
    queries: [
      { queryKey: ['user'], queryFn: fetchCurrentUser },
      { queryKey: ['stats'], queryFn: fetchStats },
      { queryKey: ['notifications'], queryFn: fetchNotifications },
    ],
  })

  return <Overview user={user} stats={stats} notifications={notifications} />
}
// Total time: the slowest request
```

**With shared queryOptions:**

```tsx
const dashboardQueries = {
  user: queryOptions({
    queryKey: ['user'],
    queryFn: fetchCurrentUser,
  }),
  stats: queryOptions({
    queryKey: ['stats'],
    queryFn: fetchStats,
  }),
  notifications: queryOptions({
    queryKey: ['notifications'],
    queryFn: fetchNotifications,
  }),
}

function Dashboard() {
  const [
    { data: user },
    { data: stats },
    { data: notifications },
  ] = useSuspenseQueries({
    queries: [
      dashboardQueries.user,
      dashboardQueries.stats,
      dashboardQueries.notifications,
    ],
  })

  return <Overview user={user} stats={stats} notifications={notifications} />
}
```

Reference: [Suspense](https://tanstack.com/query/latest/docs/framework/react/guides/suspense)
