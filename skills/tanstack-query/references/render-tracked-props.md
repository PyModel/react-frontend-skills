---
title: Preserve Tracked-Property Optimization
impact: LOW
impactDescription: prevents subscribing to unused state changes
tags: render, destructuring, optimization, tracked
---

## Preserve Tracked-Property Optimization

TanStack Query tracks property access by default. Destructuring only the properties you use is fine. Object-rest destructuring (`const { data, ...rest } = query`) reads all remaining properties and disables the benefit for that component.

**Incorrect (subscribed to unused properties):**

```tsx
function SimpleDisplay() {
  // Reads everything, so it subscribes to all changes
  const {
    data,
    error,
    isPending,
    isFetching,
    isError,
    isSuccess,
    status,
    fetchStatus,
  } = useQuery({
    queryKey: ['currentUser'],
    queryFn: fetchCurrentUser,
  })

  // But only uses data!
  return <div>{data?.name}</div>
}
```

**Correct (minimal destructuring):**

```tsx
function SimpleDisplay() {
  const { data } = useQuery({
    queryKey: ['currentUser'],
    queryFn: fetchCurrentUser,
  })

  return <div>{data?.name}</div>
}
```

**Access properties only when needed:**

```tsx
function DataWithLoading() {
  const query = useQuery({
    queryKey: ['currentUser'],
    queryFn: fetchCurrentUser,
  })

  // Access isPending only in the conditional
  if (query.isPending) return <Skeleton />

  // Access error only when the first load failed
  if (query.isLoadingError) return <ErrorDisplay error={query.error} />

  // Access data for rendering
  return <div>{query.data.name}</div>
}
```

**Avoid object rest:**

```typescript
// Reads all remaining fields and defeats tracked-property optimization.
const { data, ...queryMeta } = useQuery({
  queryKey: ['currentUser'],
  queryFn: fetchCurrentUser,
})
```

The ESLint rule `@tanstack/query/no-rest-destructuring` reports it. For manual lists, see `render-notify-props`.
