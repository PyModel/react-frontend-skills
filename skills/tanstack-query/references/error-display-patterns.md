---
title: Display Errors Appropriately
impact: MEDIUM
impactDescription: prevents silent failures and keeps good data on the screen
tags: error, display, ux, refetch, error
---

## Display Errors Appropriately

An ignored query error leaves users with an empty screen. But a query that failed in the background still has its last good data. Check `data` first, then `error`, then show the loading state.

**Incorrect (the error is ignored: an empty list and no reason):**

```tsx
function UserList() {
  const { data, isPending } = useQuery({
    queryKey: ['users'],
    queryFn: fetchUsers,
  })

  if (isPending) return <Skeleton />
  return <ul>{data?.map((user) => <li key={user.id}>{user.name}</li>)}</ul>
}
```

**Incorrect (a failed background refetch replaces the list with an error):**

```tsx
function UserList() {
  const { data, isPending, isError, error } = useQuery({
    queryKey: ['users'],
    queryFn: fetchUsers,
  })

  if (isPending) return <Skeleton />
  if (isError) return <p>{error.message}</p>
  return <ul>{data.map((user) => <li key={user.id}>{user.name}</li>)}</ul>
}
```

**Correct (data first, with a banner when the refresh failed):**

```tsx
function UserList() {
  const { data, error, refetch } = useQuery({
    queryKey: ['users'],
    queryFn: fetchUsers,
  })

  if (data) {
    return (
      <div>
        {error && <p role="alert">Failed to refresh: {error.message}</p>}
        <ul>{data.map((user) => <li key={user.id}>{user.name}</li>)}</ul>
      </div>
    )
  }

  if (error) {
    return (
      <div role="alert">
        <p>Failed to load users: {error.message}</p>
        <button onClick={() => refetch()}>Retry</button>
      </div>
    )
  }

  return <Skeleton />
}
```

**Error-specific handling:**

```tsx
function UserProfile({ userId }: { userId: string }) {
  const { data, error } = useQuery({
    queryKey: ['user', userId],
    queryFn: () => fetchUser(userId),
  })

  if (data) return <Profile user={data} />
  if (error instanceof ApiError && error.status === 404) return <NotFound />
  if (error instanceof ApiError && error.status === 403) return <Forbidden />
  if (error) return <GenericError error={error} />
  return <Skeleton />
}
```

Reference: [Status Checks in React Query](https://tkdodo.eu/blog/status-checks-in-react-query)
