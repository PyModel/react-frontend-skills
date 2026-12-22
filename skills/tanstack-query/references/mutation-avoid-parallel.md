---
title: Avoid Parallel Mutations on the Same Data
impact: MEDIUM
impactDescription: prevents an older write from overwriting a newer one
tags: mutation, parallel, race-condition, isPending
---

## Avoid Parallel Mutations on the Same Data

Parallel writes to the same resource can complete out of order. Give them a shared `scope.id`, so that TanStack Query runs them one after the other. Debounce input that replaces itself, and disable a button that must not submit twice.

**Incorrect (an older write can finish last and win):**

```tsx
function TodoItem({ todo }: { todo: Todo }) {
  const mutation = useMutation({
    mutationFn: updateTodo,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['todos'] }),
  })

  return (
    <div>
      <input
        aria-label="Title"
        defaultValue={todo.title}
        onChange={(e) => mutation.mutate({ ...todo, title: e.target.value })}
        // User types fast: "H" "He" "Hel" "Hell" "Hello"
        // 5 parallel mutations: the final title can be "Hel" instead of "Hello"
      />
    </div>
  )
}
```

**Correct (debounce the input and serialize the writes):**

```tsx
import { useDebouncedCallback } from 'use-debounce'

function TodoItem({ todo }: { todo: Todo }) {
  // Render with key={todo.id}: without it, a pending edit is saved to the next todo
  const [title, setTitle] = useState(todo.title)
  const mutation = useMutation({
    mutationFn: updateTodo,
    scope: { id: `todo:${todo.id}` }, // A slow save finishes before the next one starts
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['todos'] }),
  })

  const debouncedSave = useDebouncedCallback((newTitle: string) => {
    mutation.mutate({ ...todo, title: newTitle })
  }, 500, { flushOnExit: true }) // Save the last edit on unmount too

  return (
    <input
      aria-label="Title"
      value={title}
      onChange={(e) => {
        setTitle(e.target.value)
        debouncedSave(e.target.value)
      }}
    />
  )
}
```

Debouncing alone reduces the number of writes, but a save that takes longer than the delay still overlaps the next one. Mutations with different scope IDs still run concurrently. A scope orders the writes of one client only; writes from other clients need a version check on the server.

**Alternative: disable duplicate submission:**

```tsx
function SaveButton({ todo }: { todo: Todo }) {
  const mutation = useMutation({ mutationFn: updateTodo })

  return (
    <button
      onClick={() => mutation.mutate(todo)}
      disabled={mutation.isPending} // Prevent double-click
    >
      {mutation.isPending ? 'Saving...' : 'Save'}
    </button>
  )
}
```
