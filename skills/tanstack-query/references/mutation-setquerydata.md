---
title: Use setQueryData for Immediate Cache Updates
impact: MEDIUM
impactDescription: instant UI updates without refetch roundtrip
tags: mutation, setQueryData, cache, response
---

## Use setQueryData for Immediate Cache Updates

When mutation responses contain the updated data, use `setQueryData` to update the cache directly instead of invalidating and refetching.

**Incorrect (a second request for data that the response already holds):**

```typescript
const mutation = useMutation({
  mutationFn: updateUser,
  onSuccess: () => {
    // Refetches the user that updateUser just returned
    queryClient.invalidateQueries({ queryKey: ['users', 'detail', userId] })
  },
})
```

**Correct (use response data):**

```typescript
const mutation = useMutation({
  mutationFn: updateUser,
  onSuccess: (updatedUser) => {
    // Update cache directly with response
    queryClient.setQueryData(['users', 'detail', updatedUser.id], updatedUser)

    // Only invalidate related queries that might be affected
    queryClient.invalidateQueries({ queryKey: ['users', 'list'] })
  },
})
```

**Update nested cache entries:**

```typescript
const mutation = useMutation({
  mutationFn: (data: { todoId: string; title: string }) =>
    patchTodo(data.todoId, { title: data.title }),
  onSuccess: (updatedTodo) => {
    // Update the detail cache
    queryClient.setQueryData(['todos', 'detail', updatedTodo.id], updatedTodo)

    // Safe only because no list filters or sorts by title. A completed todo
    // would stay in the { status: 'active' } list: invalidate the lists then
    queryClient.setQueriesData<Todo[]>({ queryKey: ['todos', 'list'] }, (old) =>
      old?.map((t) => (t.id === updatedTodo.id ? updatedTodo : t))
    )
  },
})
```

Return a new object or array from the updater. A cached value that you change in place does not re-render its readers.

**When to invalidate vs setQueryData:**

| Scenario | Use |
|----------|-----|
| API returns full updated entity | `setQueryData` |
| API returns partial data | `invalidateQueries` |
| Update affects list ordering/filtering | `invalidateQueries` |
| Delete operation | Both (remove + invalidate) |
| Create operation | Both (add + invalidate for sorting) |
