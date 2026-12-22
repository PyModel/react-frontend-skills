---
title: Use useOptimistic for Instant UI Feedback
impact: HIGH
impactDescription: shows the result while the Action runs, reverts if it fails
tags: form, useOptimistic, optimistic-ui, mutation
---

## Use useOptimistic for Instant UI Feedback

`useOptimistic` shows a temporary state while an Action runs. When the Action ends, React renders the real value again: the saved item if the Action updated it, the old list if the Action failed.

**Incorrect (waiting for server response):**

```typescript
'use client'

function TodoList({ todos }: { todos: Todo[] }) {
  async function handleAdd(formData: FormData) {
    const title = formData.get('title') as string
    await addTodo(title)  // UI waits for server
  }

  return (
    <form action={handleAdd}>
      <input name="title" />
      <button>Add</button>
      <ul>
        {todos.map(todo => <li key={todo.id}>{todo.title}</li>)}
      </ul>
    </form>
  )
}
// New todo appears only after the server round trip.
```

**Correct (optimistic update):**

```typescript
'use client'

import { useOptimistic } from 'react'
import { addTodo } from './actions'

function TodoList({ todos }: { todos: Todo[] }) {
  const [optimisticTodos, addOptimisticTodo] = useOptimistic(
    todos,
    (state, newTodo: Todo) => [...state, newTodo]
  )

  async function handleAdd(formData: FormData) {
    const title = formData.get('title') as string

    addOptimisticTodo({
      id: crypto.randomUUID(),  // Temporary ID, client only
      title,
      pending: true
    })

    // Must update `todos` (for example, by revalidating the route);
    // otherwise the new item disappears when the Action ends
    await addTodo(title)
  }

  return (
    <form action={handleAdd}>
      <input name="title" />
      <button>Add</button>
      <ul>
        {optimisticTodos.map(todo => (
          <li key={todo.id} style={{ opacity: todo.pending ? 0.5 : 1 }}>
            {todo.title}
          </li>
        ))}
      </ul>
    </form>
  )
}
// Todo appears instantly with pending style
```
