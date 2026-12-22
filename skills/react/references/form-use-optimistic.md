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
```

**Correct (optimistic update):**

```typescript
'use client'

import { useOptimistic, useState } from 'react'
import { addTodo } from './actions'

function TodoList({ todos }: { todos: Todo[] }) {
  const [error, setError] = useState('')
  const [optimisticTodos, addOptimisticTodo] = useOptimistic(
    todos,
    (state, newTodo: Todo) => [...state, newTodo]
  )

  async function handleAdd(formData: FormData) {
    const title = String(formData.get('title'))
    setError('')
    addOptimisticTodo({ id: crypto.randomUUID(), title, pending: true })

    try {
      // Must update `todos` (for example, by revalidating the route);
      // otherwise the new item disappears when the Action ends
      await addTodo(title)
    } catch {
      // An uncaught error replaces the list with the error boundary
      setError(`Could not add "${title}"`)
    }
  }

  return (
    <form action={handleAdd}>
      <label>Title <input name="title" required /></label>
      <button>Add</button>
      {error && <p role="alert">{error}</p>}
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
```
