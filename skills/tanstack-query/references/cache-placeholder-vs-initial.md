---
title: Use placeholderData vs initialData Correctly
impact: HIGH
impactDescription: prevents stale data bugs and incorrect cache behavior
tags: cache, placeholderData, initialData, loading, ux
---

## Use placeholderData vs initialData Correctly

`placeholderData` and `initialData` both show data immediately, but they have different cache semantics. Wrong choice causes stale data or unexpected refetches.

**initialData**: Persisted to cache, affects staleTime, used as real data.
**placeholderData**: Not persisted, never affects staleTime, purely for UI.

**Incorrect (initialData for preview data):**

```typescript
// Using initialData for a preview - BAD!
const { data } = useQuery({
  queryKey: ['users', 'detail', userId],
  queryFn: () => fetchUser(userId),
  initialData: { name: 'Loading...', id: userId }, // Fake data in cache!
  staleTime: 5 * 60 * 1000,
})
// Problem: "Loading..." is now cached for 5 minutes!
// If user navigates away and back, they see "Loading..." as real data
```

**Correct (placeholderData for preview):**

```tsx
function UserName({ userId }: { userId: string }) {
  const { data, error, isPlaceholderData } = useQuery({
    queryKey: ['users', 'detail', userId],
    queryFn: () => fetchUser(userId),
    placeholderData: { name: 'Loading...', id: userId },
    staleTime: 5 * 60 * 1000,
  })

  // When the first fetch fails, the placeholder is gone
  if (!data) return <p role="alert">{error?.message}</p>
  return <div className={isPlaceholderData ? 'opacity-50' : ''}>{data.name}</div>
}
```

**Pagination (keep the previous page while the next one loads):**

```typescript
import { keepPreviousData, useQuery } from '@tanstack/react-query'

const { data, isPlaceholderData } = useQuery({
  queryKey: ['users', 'list', { page }],
  queryFn: () => fetchUserList({ page }),
  placeholderData: keepPreviousData, // Without it, each page that is not cached shows the loading state
})
```

**When to use initialData:**

```typescript
// Cache-to-cache: only when a list item has every field of the detail.
// For a partial item use placeholderData: initialData is stored as the real detail
const { data: user } = useQuery({
  queryKey: ['users', 'detail', userId],
  queryFn: () => fetchUser(userId),
  initialData: () => {
    // Get from cached list if available
    const users = queryClient.getQueryData<User[]>(['users', 'list'])
    return users?.find(u => u.id === userId)
  },
  initialDataUpdatedAt: () => {
    // Use list's updatedAt for staleTime calculation
    return queryClient.getQueryState(['users', 'list'])?.dataUpdatedAt
  },
})
```

**Summary:**
- `placeholderData`: Temporary UI, not cached, for skeletons/previews
- `initialData`: Real data, cached, for cache-to-cache or server-provided data
