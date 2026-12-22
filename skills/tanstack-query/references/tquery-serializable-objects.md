---
title: Use Serializable Objects in Query Keys
impact: HIGH
impactDescription: prevents key collisions and a new cache entry on every render
tags: query, keys, objects, serialization, filters
---

## Use Serializable Objects in Query Keys

A query key is hashed with `JSON.stringify` and sorted object keys. Property order does not matter, but everything that JSON drops disappears from the hash. Functions and `undefined` properties are removed, `Map`, `Set`, `URLSearchParams` and private class fields become `{}`, and a `BigInt` throws. Two different keys can then share one cache entry.

**Incorrect (different queries share one entry, or each render creates a new one):**

```typescript
// The function is dropped: every filter hashes to ["users",{}]
const { data } = useQuery({
  queryKey: ['users', { filter: (u: User) => u.active }],
  queryFn: () => fetchUsers(),
})

// Hashes to ["search",{}] for every search
const { data: search } = useQuery({
  queryKey: ['search', new URLSearchParams({ q: term })],
  queryFn: () => searchUsers({ q: term }),
})

// A new Date on each render is a new key: each result renders again, so the requests never stop
const { data: events } = useQuery({
  queryKey: ['events', { date: new Date() }],
  queryFn: () => fetchEvents(new Date()),
})
```

**Correct (serializable primitives and plain objects):**

```typescript
// Plain objects with primitive values
const { data } = useQuery({
  queryKey: ['users', { status: 'active', role: 'admin' }],
  queryFn: () => fetchUserList({ status: 'active', role: 'admin' }),
})

// Extract serializable properties
const { data: search } = useQuery({
  queryKey: ['search', { q: term }],
  queryFn: () => searchUsers({ q: term }),
})

// A date that changes only when the user selects another one
const { data: events } = useQuery({
  queryKey: ['events', { date: selectedDate.toISOString() }],
  queryFn: () => fetchEvents(selectedDate),
})
```

**Safe types for query keys:**
- Strings, numbers, booleans, null
- Arrays and plain objects of the above
- ISO date strings (a `Date` hashes to the same string, but as an invalidation filter it matches every other `Date`)
