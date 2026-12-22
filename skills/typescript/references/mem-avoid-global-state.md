---
title: Bound Module-Level Caches
impact: MEDIUM
impactDescription: a module-level Map without a limit grows until the process runs out of memory
tags: mem, cache, lru, module-state, server
---

## Bound Module-Level Caches

A module-level collection lives as long as the process. On a server, a `Map` that only grows is a leak, and every request shares it. Give a cache a maximum size and a lifetime.

**Incorrect (never evicts, and serves stale users forever):**

```typescript
const userCache = new Map<string, User>()

export async function getUser(id: string): Promise<User> {
  const cached = userCache.get(id)
  if (cached) return cached

  const user = await fetchUser(id)
  userCache.set(id, user)
  return user
}
```

**Correct (bounded size and age):**

```typescript
import { LRUCache } from 'lru-cache'

const userCache = new LRUCache<string, User>({ max: 1000, ttl: 60_000 })

export async function getUser(id: string): Promise<User> {
  const cached = userCache.get(id)
  if (cached) return cached

  const user = await fetchUser(id)
  userCache.set(id, user)
  return user
}
```

**Never keep request data in a module variable.** Concurrent requests overwrite each other, and one user can receive the data of another. Pass it as an argument, or use `AsyncLocalStorage`, which gives each request its own store:

```typescript
import { AsyncLocalStorage } from 'node:async_hooks'

const requestContext = new AsyncLocalStorage<{ userId: string }>()

export function runForUser<T>(userId: string, handler: () => T): T {
  return requestContext.run({ userId }, handler)
}

export function currentUserId(): string {
  const store = requestContext.getStore()
  if (!store) throw new Error('currentUserId() called outside a request')
  return store.userId
}
```

For metadata that belongs to an object, use `mem-use-weakmap-for-metadata` instead of a cache.

Reference: [lru-cache](https://github.com/isaacs/node-lru-cache#readme) · [Node.js AsyncLocalStorage](https://nodejs.org/api/async_context.html#class-asynclocalstorage)
