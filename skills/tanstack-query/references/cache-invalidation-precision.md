---
title: Invalidate with Precision
impact: MEDIUM
impactDescription: refetches only the mounted queries that the mutation changed
tags: cache, invalidation, mutations, precision
---

## Invalidate with Precision

`invalidateQueries` marks every matching query stale and refetches the mounted ones, except disabled queries and those with `staleTime: 'static'`. The others refetch when they are used again. Without a filter it matches the whole cache, so one mutation refetches everything on the screen. Use hierarchical keys to match the entity that changed.

**Incorrect (refetches every mounted query, related or not):**

```typescript
const mutation = useMutation({
  mutationFn: updateUser,
  onSuccess: () => queryClient.invalidateQueries(),
})
```

**Correct (invalidate the entity that changed):**

```typescript
const mutation = useMutation({
  mutationFn: updateUser,
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
})
```

Prefer one refetch too many to stale data on the screen. Narrow the key only when the extra refetches are expensive.

**Narrower (the response already holds the new detail):**

```typescript
const mutation = useMutation({
  mutationFn: updateUser,
  onSuccess: (updatedUser) => {
    // Update the detail directly: no refetch needed
    queryClient.setQueryData(['users', 'detail', updatedUser.id], updatedUser)
    // The server decides how the change affects sorting and filtering
    return queryClient.invalidateQueries({ queryKey: ['users', 'list'] })
  },
})
```

**Use exact match when needed:**

```typescript
// Matches only ['users', 'list', { status: 'active' }]. Without exact it also
// matches longer keys and { status: 'active', page: 2 }
queryClient.invalidateQueries({
  queryKey: ['users', 'list', { status: 'active' }],
  exact: true,
})
```

Reference: [Query Invalidation](https://tanstack.com/query/latest/docs/framework/react/guides/query-invalidation)
