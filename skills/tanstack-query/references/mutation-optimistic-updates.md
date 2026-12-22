---
title: Implement Optimistic Updates with Rollback
impact: HIGH
impactDescription: instant UI feedback, proper error recovery
tags: mutation, optimistic, rollback, onMutate, onError
---

## Implement Optimistic Updates with Rollback

Optimistic updates show changes immediately while the server processes. When you write to the cache, roll back in `onError`: a failed mutation otherwise leaves the wrong value on the screen.

**Incorrect (no rollback on error):**

```typescript
import { toast } from 'sonner'

const mutation = useMutation({
  mutationFn: updateTodo,
  onMutate: async (newTodo) => {
    // Optimistically update
    queryClient.setQueryData<Todo[]>(['todos'], (old) =>
      old?.map((t) => (t.id === newTodo.id ? newTodo : t))
    )
  },
  onError: () => {
    toast.error('Failed to update')
    // The rejected value stays on the screen until the next refetch
  },
})
```

**Correct (full optimistic update pattern):**

```typescript
import { toast } from 'sonner'

const mutation = useMutation({
  mutationFn: updateTodo,
  onMutate: async (newTodo) => {
    // 1. Cancel in-flight refetches (they'd overwrite our optimistic update)
    await queryClient.cancelQueries({ queryKey: ['todos'] })

    // 2. Snapshot current state for rollback
    const previousTodos = queryClient.getQueryData<Todo[]>(['todos'])

    // 3. Optimistically update cache
    queryClient.setQueryData<Todo[]>(['todos'], (old) =>
      old?.map((t) => (t.id === newTodo.id ? newTodo : t))
    )

    // 4. Return the snapshot for rollback
    return { previousTodos }
  },
  onError: (_error, _newTodo, onMutateResult) => {
    // 5. Rollback on error
    queryClient.setQueryData(['todos'], onMutateResult?.previousTodos)
    toast.error('Failed to update')
  },
  // 6. Always refetch to sync with server; the mutation stays pending until then
  onSettled: () => queryClient.invalidateQueries({ queryKey: ['todos'] }),
})
```

If the user can start a second mutation before the first one settles, its refetch overwrites the newer optimistic value. Give the mutation a `mutationKey` and invalidate only when `queryClient.isMutating({ mutationKey }) === 1`.

**Simpler (one component shows the change, no cache write and no rollback):**

```tsx
import { toast } from 'sonner'

function TodoItem({ todo }: { todo: Todo }) {
  const mutation = useMutation({
    mutationFn: updateTodo,
    onError: () => toast.error('Failed to update'), // The old value comes back
    // Return the promise: isPending stays true until the new data is there
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['todos'] }),
  })
  const { title, completed } = mutation.isPending ? mutation.variables : todo

  return (
    <button onClick={() => mutation.mutate({ ...todo, completed: !completed })}>
      {completed ? 'Done' : 'Open'}: {title}
    </button>
  )
}
```

Reference: [Optimistic Updates](https://tanstack.com/query/latest/docs/framework/react/guides/optimistic-updates)
