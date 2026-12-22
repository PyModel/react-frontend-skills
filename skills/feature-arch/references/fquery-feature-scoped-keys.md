---
title: Use Feature-Scoped Query Keys
impact: MEDIUM-HIGH
impactDescription: two features cannot overwrite each other's cache entry
tags: query, cache, keys, tanstack-query
---

## Use Feature-Scoped Query Keys

The cache is global: two features with the same key share one entry, also when their data has a different shape. Start each key with the name of the feature, and create all keys of a feature in one factory.

**Incorrect (same key, different data):**

```typescript
// src/features/user/components/user-profile.tsx
const profile = useQuery({ queryKey: ['user', userId], queryFn: () => getUser(userId) })

// src/features/admin/components/user-audit.tsx
const audit = useQuery({ queryKey: ['user', userId], queryFn: () => getUserAudit(userId) })
// One of them gets the data of the other
```

**Correct (a factory for each feature):**

```typescript
// src/features/user/api/user-keys.ts
export const userKeys = {
  all: ['user'] as const,
  lists: () => [...userKeys.all, 'list'] as const,
  list: (filters: UserFilters) => [...userKeys.lists(), filters] as const,
  details: () => [...userKeys.all, 'detail'] as const,
  detail: (userId: string) => [...userKeys.details(), userId] as const,
}

// src/features/admin/api/admin-keys.ts
export const adminKeys = {
  all: ['admin'] as const,
  userAudit: (userId: string) => [...adminKeys.all, 'user-audit', userId] as const,
}
```

**Invalidate by prefix:**

```typescript
queryClient.invalidateQueries({ queryKey: userKeys.lists() }) // All lists, no details
queryClient.invalidateQueries({ queryKey: userKeys.all }) // Everything of the feature
```

Reference: [TanStack Query - query keys](https://tanstack.com/query/latest/docs/framework/react/guides/query-keys)
