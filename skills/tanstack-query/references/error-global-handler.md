---
title: Use Global Error Handler for Common Errors
impact: MEDIUM
impactDescription: one toast per failed request instead of one per component
tags: error, global, handler, toast, redirect
---

## Use Global Error Handler for Common Errors

An effect that shows a toast runs in every component that uses the query, so one failed request shows several toasts. The `onError` of `QueryCache` and `MutationCache` runs once per failed request.

**Incorrect (one toast per component that uses the query):**

```typescript
import { toast } from 'sonner'

function useCurrentUser() {
  const query = useQuery({ queryKey: ['currentUser'], queryFn: fetchCurrentUser })

  useEffect(() => {
    if (query.error) toast.error('Something went wrong')
  }, [query.error])

  return query
}
```

**Correct (global handler):**

```typescript
import { toast } from 'sonner'

const isUnauthorized = (error: Error) => error instanceof ApiError && error.status === 401

const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => {
      if (isUnauthorized(error)) {
        window.location.assign('/login')
        return
      }
      // Without data the component shows the error itself; toast only for a failed refresh
      if (query.state.data !== undefined && !query.meta?.silent) {
        toast.error(`Could not refresh: ${error.message}`)
      }
    },
  }),
  mutationCache: new MutationCache({
    onError: (error, _variables, _onMutateResult, mutation) => {
      if (isUnauthorized(error)) window.location.assign('/login')
      else if (!mutation.meta?.silent) toast.error('Failed to save. Please try again.')
    },
  }),
})
```

**Opt out with query meta:**

```typescript
useQuery({
  queryKey: ['notifications'],
  queryFn: fetchNotifications,
  refetchInterval: 30_000,
  meta: { silent: true }, // No toast when a poll fails
})
```

Reference: [React Query Error Handling](https://tkdodo.eu/blog/react-query-error-handling)
