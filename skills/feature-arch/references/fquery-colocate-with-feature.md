---
title: Colocate Data Fetching with Features
impact: MEDIUM-HIGH
impactDescription: a component does not know the URL, the key or the response of the API
tags: query, colocation, data-fetching, tanstack-query, queryOptions
---

## Colocate Data Fetching with Features

The feature that owns the data also has the request function, the query key and the `queryOptions`. Other code uses the options or a hook and never writes a key.

**Incorrect (URL and key in the component):**

```typescript
// src/features/user/components/user-profile.tsx
export function UserProfile({ userId }: { userId: string }) {
  const { data: user } = useQuery({
    queryKey: ['user', userId],
    queryFn: async (): Promise<User> => (await fetch(`/api/users/${userId}`)).json(),
  })
  return <h1>{user?.name}</h1>
}
```

**Correct (one module for the request, one for the options):**

```typescript
// src/features/user/api/get-user.ts
export async function getUser(userId: string, signal?: AbortSignal): Promise<User> {
  const response = await fetch(`/api/users/${encodeURIComponent(userId)}`, { signal })
  if (!response.ok) throw new Error(`Loading the user failed: ${response.status}`)
  return userSchema.parse(await response.json())
}
```

```typescript
// src/features/user/api/user-queries.ts, with userKeys from ./user-keys
export const userQueries = {
  detail: (userId: string) =>
    queryOptions({
      queryKey: userKeys.detail(userId),
      queryFn: ({ signal }) => getUser(userId, signal),
    }),
}
```

```typescript
// src/features/user/components/user-profile.tsx
export function UserProfile({ userId }: { userId: string }) {
  const { data: user, error, refetch } = useQuery(userQueries.detail(userId))

  if (!user) return error ? <LoadError onRetry={() => refetch()} /> : <ProfileSkeleton />
  return <h1>{user.name}</h1>
}
```

The page can prefetch with the same `userQueries.detail(userId)`. If many features call the same endpoints, or the client is generated, keep the requests in `shared/api/`.

Reference: [TanStack Query - queryOptions](https://tanstack.com/query/latest/docs/framework/react/guides/query-options) · [Bulletproof React - project structure](https://github.com/alan2207/bulletproof-react/blob/master/docs/project-structure.md)
