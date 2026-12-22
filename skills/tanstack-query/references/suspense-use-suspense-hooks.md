---
title: Use Suspense Hooks for Simpler Loading States
impact: MEDIUM
impactDescription: eliminates loading checks, cleaner component code
tags: suspense, useSuspenseQuery, loading, react
---

## Use Suspense Hooks for Simpler Loading States

`useSuspenseQuery` suspends the component during loading, guaranteeing `data` is defined when the component renders. This eliminates loading state checks and simplifies component logic.

**Without Suspense (loading checks everywhere):**

```tsx
function UserProfile({ userId }: { userId: string }) {
  const { data: user, error } = useQuery({
    queryKey: ['user', userId],
    queryFn: () => fetchUser(userId),
  })

  if (user) return <div>{user.name}</div>
  if (error) return <ErrorDisplay error={error} />
  return <Skeleton />
}
```

**With Suspense (data always defined):**

```tsx
import { useSuspenseQuery } from '@tanstack/react-query'
import { ErrorBoundary } from 'react-error-boundary'

function UserProfile({ userId }: { userId: string }) {
  const { data: user } = useSuspenseQuery({
    queryKey: ['user', userId],
    queryFn: () => fetchUser(userId),
  })

  // data is always defined here
  return <div>{user.name}</div>
}

// Parent handles loading via Suspense boundary
function UserProfilePage({ userId }: { userId: string }) {
  return (
    <ErrorBoundary fallback={<UserError />}>
      <Suspense fallback={<Skeleton />}>
        <UserProfile userId={userId} />
      </Suspense>
    </ErrorBoundary>
  )
}
```

**Key differences from useQuery:**

| Feature | useQuery | useSuspenseQuery |
|---------|----------|------------------|
| `data` type | `T \| undefined` | `T` (guaranteed) |
| `isPending` | Can be `true` | Always `false` |
| `status` | `'pending' \| 'error' \| 'success'` | `'error' \| 'success'` |
| `enabled` option | Supported | Not supported |
| `placeholderData` | Supported | Not supported |

**No `enabled` option:** the hook always fetches. When the input can be missing, render the component only when it exists: `{userId && <UserProfile userId={userId} />}`.

**Key changes show the fallback again.** Wrap the state update in a transition to keep the current content on the screen while the new data loads:

```tsx
function UserPicker({ ids }: { ids: string[] }) {
  const [userId, setUserId] = useState(ids[0])
  const [isPending, startTransition] = useTransition()

  return (
    <div aria-busy={isPending}>
      {ids.map((id) => (
        <button key={id} onClick={() => startTransition(() => setUserId(id))}>{id}</button>
      ))}
      {userId && <UserProfilePage userId={userId} />}
    </div>
  )
}
```

Reference: [Suspense](https://tanstack.com/query/latest/docs/framework/react/guides/suspense)
