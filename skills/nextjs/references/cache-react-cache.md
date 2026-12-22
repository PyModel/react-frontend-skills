---
title: Use React cache() for Request Deduplication
impact: HIGH
impactDescription: runs a query once per request instead of once per component
tags: cache, react-cache, deduplication, server-components
---

## Use React cache() for Request Deduplication

Wrap database queries and other non-`fetch` reads in `cache()` so every component in a render pass shares one call. Next.js already memoizes identical GET `fetch` calls during a render, so `cache()` adds nothing around a plain `fetch`.

**Incorrect (one query per component):**

```typescript
// lib/data.ts
export async function getUser(id: string) {
  return db.user.findUnique({ where: { id } })
}

// components/Header.tsx
export async function Header({ userId }: { userId: string }) {
  const user = await getUser(userId) // Query 1
  return <h1>Welcome, {user?.name}</h1>
}

// components/Sidebar.tsx
export async function Sidebar({ userId }: { userId: string }) {
  const user = await getUser(userId) // Query 2, same row
  return <nav>{user?.role === 'admin' && <AdminLinks />}</nav>
}
```

**Correct (one query per request):**

```typescript
// lib/data.ts
import { cache } from 'react'

export const getUser = cache(async (id: string) => {
  return db.user.findUnique({ where: { id } })
})
// Header and Sidebar stay the same and share the result
```

- Pass primitives. `cache()` compares arguments by identity, so a new object literal always misses.
- Define the cached function once at module level and import it. A second `cache()` call creates a separate cache.
- The result lives for one request. To reuse it across requests, use `'use cache'`.

Reference: [cache](https://react.dev/reference/react/cache)
