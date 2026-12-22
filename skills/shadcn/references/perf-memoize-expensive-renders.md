---
title: Memoize Expensive Component Renders
impact: LOW-MEDIUM
impactDescription: skips rows whose props did not change
tags: perf, memo, react-compiler, re-renders, lists
---

## Memoize Expensive Component Renders

A row can skip a render only when all its props are the same as before. Pass the item and a stable callback, and let the row call it with its own id. With React Compiler that is enough. Without the compiler, also wrap the row in `memo`, but only when the Profiler shows that the list is slow.

**Incorrect (each selection renders every row again, also with React Compiler, because each row gets a new function):**

```tsx
function UserPicker({ users }: { users: User[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null)

  return (
    <ul>
      {users.map((user) => (
        <UserRow key={user.id} user={user} isSelected={user.id === selectedId} onSelect={() => setSelectedId(user.id)} />
      ))}
    </ul>
  )
}
```

**Correct (stable props; with React Compiler, remove `memo`):**

```tsx
const MemoUserRow = memo(function MemoUserRow({
  user,
  isSelected,
  onSelect,
}: {
  user: User
  isSelected: boolean
  onSelect: (id: string) => void
}) {
  return (
    <li>
      <Button
        variant={isSelected ? "secondary" : "ghost"}
        aria-pressed={isSelected}
        onClick={() => onSelect(user.id)}
      >
        {user.name}
      </Button>
    </li>
  )
})

function UserPicker({ users }: { users: User[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null)

  return (
    <ul>
      {users.map((user) => (
        <MemoUserRow key={user.id} user={user} isSelected={user.id === selectedId} onSelect={setSelectedId} />
      ))}
    </ul>
  )
}
```

React Compiler caches the result of `users.map()` as one value, not each row. When `selectedId` changes, the callback runs again for every user, and an inline arrow is a new prop for each row.

In Next.js, install `babel-plugin-react-compiler` and set `reactCompiler: true` in `next.config.ts`.

Reference: [React Compiler](https://react.dev/learn/react-compiler) · [React memo](https://react.dev/reference/react/memo)
