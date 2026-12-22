---
title: Use throwOnError with Error Boundaries
impact: MEDIUM
impactDescription: bubbles errors to boundaries, enables catch-all handling
tags: error, throwOnError, error-boundary, propagation
---

## Use throwOnError with Error Boundaries

By default, query errors are returned in the `error` field. `throwOnError` throws them during render, so that an Error Boundary can show one error UI for a whole section. Throw only when there is no data: `throwOnError: true` also throws when a background refetch fails, and then the fallback replaces content that is still good.

**Incorrect (a failed background refetch replaces the page with the fallback):**

```tsx
function UserProfile() {
  const { data } = useQuery({
    queryKey: ['currentUser'],
    queryFn: fetchCurrentUser,
    throwOnError: true,
  })

  return <div>{data?.name}</div>
}
```

**Correct (throw only when there is nothing to show):**

```tsx
import { ErrorBoundary } from 'react-error-boundary'

function UserProfile() {
  const { data } = useQuery({
    queryKey: ['currentUser'],
    queryFn: fetchCurrentUser,
    throwOnError: (_error, query) => query.state.data === undefined,
  })

  // throwOnError covers errors, not the pending state
  if (!data) return <Skeleton />
  return <div>{data.name}</div>
}

function UserPage() {
  return (
    <ErrorBoundary fallback={<UserError />}>
      <UserProfile />
    </ErrorBoundary>
  )
}
```

`useSuspenseQuery` always behaves this way: it throws without data and keeps the data when a refetch fails. For a retry button in the fallback, see `suspense-error-boundaries`.

**Handle 4xx in the component and throw the rest, for all queries:**

```typescript
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      throwOnError: (error, query) =>
        query.state.data === undefined && !(error instanceof ApiError && error.status < 500),
    },
  },
})
```

Reference: [React Query Error Handling](https://tkdodo.eu/blog/react-query-error-handling)
