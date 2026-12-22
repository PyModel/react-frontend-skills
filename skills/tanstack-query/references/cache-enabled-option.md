---
title: Use enabled or skipToken for Conditional Queries
impact: HIGH
impactDescription: prevents invalid requests, enables dependent queries
tags: cache, enabled, conditional, dependent-queries
---

## Use enabled or skipToken for Conditional Queries

Queries run when mounted by default. Use `enabled` to pause based on runtime state, or `skipToken` when TypeScript should prevent the query function from existing until its input is available.

**Incorrect (query runs with undefined parameter):**

```tsx
function UserProfile({ userId }: { userId?: string }) {
  // Runs immediately, even when userId is undefined!
  const { data } = useQuery({
    queryKey: ['user', userId],
    queryFn: () => fetchUser(userId!), // Dangerous assertion
  })
  // API receives: GET /users/undefined
}
```

**Correct (skipToken keeps the query function type-safe):**

```tsx
import { skipToken, useQuery } from '@tanstack/react-query'

function UserProfile({ userId }: { userId?: string }) {
  const { data, error } = useQuery({
    queryKey: ['user', userId],
    queryFn: userId ? () => fetchUser(userId) : skipToken,
  })

  if (!userId) return <div>Select a user</div>
  if (data) return <div>{data.name}</div>
  if (error) return <div>{error.message}</div>
  return <Skeleton />
}
```

**Dependent queries (waterfall is intentional):**

```typescript
function UserProjects({ userId }: { userId: string }) {
  // First query: get user
  const { data: user } = useQuery({
    queryKey: ['user', userId],
    queryFn: () => fetchUser(userId),
  })

  // Second query: depends on the user's organizationId
  const organizationId = user?.organizationId
  const { data: projects } = useQuery({
    queryKey: ['projects', organizationId],
    queryFn: organizationId ? () => fetchProjects(organizationId) : skipToken, // Wait for user data
  })
}
```

**Skip query based on feature flag:**

```typescript
const { data: experiments } = useQuery({
  queryKey: ['experiments'],
  queryFn: fetchExperiments,
  enabled: featureFlags.experimentsEnabled,
})
```

**Behavior notes:**
- A disabled query with no cached data has `isPending: true` and `fetchStatus: 'idle'`. Use `isLoading` (`isPending && isFetching`) for a spinner that must not appear while the query is disabled.
- `invalidateQueries` does not refetch a disabled query.
- `refetch()` fails for a query whose `queryFn` is `skipToken`; use `enabled: false` if you call `refetch()`.
- Prefer restructuring the API to remove dependent waterfalls when both resources can be fetched together.

Reference: [TanStack Query disabling/pausing queries](https://tanstack.com/query/latest/docs/framework/react/guides/disabling-queries)
