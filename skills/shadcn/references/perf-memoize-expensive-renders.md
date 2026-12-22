---
title: Memoize Expensive Component Renders
impact: LOW-MEDIUM
impactDescription: skips rows whose props did not change
tags: perf, memo, react-compiler, re-renders, lists
---

## Memoize Expensive Component Renders

Let React Compiler memoize: it caches components, values and callbacks at build time, and you write none of it by hand. Add `memo` yourself only when the project does not use the compiler and the Profiler shows that a list re-renders slowly.

**Incorrect (each selection renders every row again):**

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

**Correct (React Compiler, for example in Next.js; the component stays as it is):**

```tsx
// next.config.ts, after: npm install -D babel-plugin-react-compiler
import type { NextConfig } from "next"

const nextConfig: NextConfig = { reactCompiler: true }

export default nextConfig
```

**Correct (no compiler, slow list: `memo` with stable props):**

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
      <Button variant={isSelected ? "secondary" : "ghost"} onClick={() => onSelect(user.id)}>
        {user.name}
      </Button>
    </li>
  )
})

function UserPicker({ users }: { users: User[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null)

  return (
    <ul>
      {/* setSelectedId is stable. An inline arrow here would defeat memo */}
      {users.map((user) => (
        <MemoUserRow key={user.id} user={user} isSelected={user.id === selectedId} onSelect={setSelectedId} />
      ))}
    </ul>
  )
}
```

Reference: [React Compiler](https://react.dev/learn/react-compiler) · [React memo](https://react.dev/reference/react/memo)
