---
title: Memoize Expensive Select Functions
impact: LOW-MEDIUM
impactDescription: prevents repeated computation on every render
tags: render, select, memoization, useCallback, react-compiler
---

## Memoize Expensive Select Functions

TanStack Query runs `select` again when the data or the function reference changes. An inline function has a new reference on every render, so an expensive `select` repeats its work each time. React Compiler keeps the reference stable for you. Without it, extract the function or use `useCallback`.

**Incorrect (sorts the whole list on every render, without React Compiler):**

```tsx
function TodoList() {
  const { data: todos } = useQuery({
    queryKey: ['todos'],
    queryFn: fetchTodos,
    select: (todos) => todos.toSorted((a, b) => a.title.localeCompare(b.title)),
  })

  return <ul>{todos?.map((todo) => <li key={todo.id}>{todo.title}</li>)}</ul>
}
```

**Correct (extract it: the reference never changes):**

```tsx
const sortByTitle = (todos: Todo[]) => todos.toSorted((a, b) => a.title.localeCompare(b.title))

function TodoList() {
  const { data: todos } = useQuery({
    queryKey: ['todos'],
    queryFn: fetchTodos,
    select: sortByTitle,
  })

  return <ul>{todos?.map((todo) => <li key={todo.id}>{todo.title}</li>)}</ul>
}
```

**Correct (useCallback when it closes over props):**

```tsx
function TodoSearch({ term }: { term: string }) {
  const { data: todos } = useQuery({
    queryKey: ['todos'],
    queryFn: fetchTodos,
    select: useCallback(
      (todos: Todo[]) => todos.filter((todo) => todo.title.includes(term)),
      [term]
    ),
  })

  return <ul>{todos?.map((todo) => <li key={todo.id}>{todo.title}</li>)}</ul>
}
```

Keep a cheap `select` inline, for example `(user) => user.name` or `(todos) => todos.length`.

Reference: [Render Optimizations](https://tanstack.com/query/latest/docs/framework/react/guides/render-optimizations)
