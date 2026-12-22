---
title: Separate Server State from Client State
impact: MEDIUM-HIGH
impactDescription: no copy of server data that can become stale
tags: fstate, server-state, client-state, tanstack-query
---

## Separate Server State from Client State

Data from the server can change without you, and needs caching, deduplication and a refetch. A query library does this. Keep only the choices of the user in client state, and store an id instead of a copy of the object.

**Incorrect (server data in a client store):**

```typescript
import { create } from 'zustand'

interface UserState {
  users: User[]
  selectedUser: User | null
  loadUsers: () => Promise<void>
}

export const useUserStore = create<UserState>()((set) => ({
  users: [],
  selectedUser: null, // Shows the old name after a refetch of users
  loadUsers: async () => set({ users: await getUsers() }),
}))
```

**Correct (query cache for the data, local state for the choice):**

```typescript
export function UserAdmin() {
  const { data: users, error, refetch } = useQuery({ queryKey: userKeys.lists(), queryFn: getUsers })
  const [selectedId, setSelectedId] = useState<string | null>(null)

  if (!users) return error ? <LoadError onRetry={() => refetch()} /> : <UserListSkeleton />
  const selectedUser = users.find((user) => user.id === selectedId)

  return (
    <>
      <UserList users={users} onSelect={setSelectedId} />
      {selectedUser && <UserDetails user={selectedUser} />}
    </>
  )
}
```

| State | Keep it in |
|---|---|
| Data from the API | The query cache |
| Filters, tab, page | The URL (see the `nuqs` skill) |
| Form values | The form library |
| Open, selected, hovered | `useState` in the component |
| Client data that several pages use | A store of the feature |

Reference: [TanStack Query - does it replace client state?](https://tanstack.com/query/latest/docs/framework/react/guides/does-this-replace-client-state) · [React - choosing the state structure](https://react.dev/learn/choosing-the-state-structure#avoid-duplication-in-state)
