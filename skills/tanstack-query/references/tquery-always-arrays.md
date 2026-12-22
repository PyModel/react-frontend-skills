---
title: Always Use Array Query Keys
impact: MEDIUM
impactDescription: prevents a second cache entry that invalidation never reaches
tags: query, keys, arrays, consistency
---

## Always Use Array Query Keys

TanStack Query hashes the key exactly as you pass it. It does not wrap a string in an array, so `'currentUser'` and `['currentUser']` are two cache entries, and an array filter never matches the string entry. TypeScript rejects a string key. Untyped JavaScript runs, and only logs an error in development.

**Incorrect (invalidation misses the string key):**

```typescript
// Cached under the string itself
const { data: user } = useQuery({
  queryKey: 'currentUser',
  queryFn: fetchCurrentUser,
})

const { data: settings } = useQuery({
  queryKey: ['currentUser', 'settings'],
  queryFn: fetchUserSettings,
})

// Matches only ['currentUser', 'settings']: the user stays stale
queryClient.invalidateQueries({ queryKey: ['currentUser'] })
```

**Correct (always arrays):**

```typescript
// Always arrays, even for single elements
const { data: user } = useQuery({
  queryKey: ['currentUser'],
  queryFn: fetchCurrentUser,
})

const { data: settings } = useQuery({
  queryKey: ['currentUser', 'settings'],
  queryFn: fetchUserSettings,
})

// Clear invalidation hierarchy
queryClient.invalidateQueries({ queryKey: ['currentUser'] }) // Matches both
```
