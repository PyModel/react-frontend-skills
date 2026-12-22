---
title: Use cache() for Request Deduplication
impact: HIGH
impactDescription: eliminates duplicate fetches per render
tags: data, cache, deduplication, react
---

## Use cache() for Request Deduplication

Wrap data access functions with `cache()` to deduplicate identical calls while a request renders. Multiple Server Components can read the same data without duplicate queries, so you do not have to pass it down as props.

**Incorrect (one query per component):**

```typescript
// lib/data.ts
export async function getUser(id: string) {
  return db.user.findUnique({ where: { id } })
}

// components/Header.tsx
async function Header() {
  const user = await getUser('123')  // Query #1
  return <h1>Welcome, {user?.name}</h1>
}

// components/Sidebar.tsx
async function Sidebar() {
  const user = await getUser('123')  // Query #2 - duplicate!
  return <nav>{user?.role === 'admin' && <AdminNav />}</nav>
}
```

**Correct (deduplicated with cache):**

```typescript
// lib/data.ts
import { cache } from 'react'

// Module scope: every component must import this same function
export const getUser = cache(async (id: string) => {
  return db.user.findUnique({ where: { id } })
})

// components/Header.tsx
async function Header() {
  const user = await getUser('123')  // Query
  return <h1>Welcome, {user?.name}</h1>
}

// components/Sidebar.tsx
async function Sidebar() {
  const user = await getUser('123')  // Cached result reused
  return <nav>{user?.role === 'admin' && <AdminNav />}</nav>
}
```

**Notes:**
- `cache()` works only in Server Components and only for calls made while a component renders. The next request starts with an empty cache; for cross-request caching, use your framework's caching mechanism.
- React compares arguments with `Object.is`. Pass primitives: a new object literal per call never hits the cache.
- Next.js already memoizes identical `fetch` GET requests in a render. Use `cache()` for database queries and other non-`fetch` work.
