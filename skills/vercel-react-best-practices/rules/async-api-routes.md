---
title: Prevent Waterfall Chains in API Routes
impact: CRITICAL
impactDescription: removes sequential round trips
tags: api-routes, server-actions, waterfalls, parallelization
---

## Prevent Waterfall Chains in API Routes

In API routes and Server Actions, start independent operations immediately, even if you don't await them yet.

**Incorrect (config waits for auth, data waits for both):**

```typescript
export async function GET(request: Request) {
  const session = await auth()
  const config = await fetchConfig()
  const data = await fetchData(session.user.id)
  return Response.json({ data, config })
}
```

**Correct (auth and config start immediately, data waits only for auth):**

```typescript
export async function GET(request: Request) {
  const [config, data] = await Promise.all([
    fetchConfig(),
    auth().then(session => fetchData(session.user.id))
  ])
  return Response.json({ data, config })
}
```

Pass every started promise to `Promise.all` in the same step. If you start a promise, then `await` another one first, an early rejection has no handler, and Node.js reports an unhandled rejection.

For operations with more complex dependency chains, use `better-all` to automatically maximize parallelism (see Dependency-Based Parallelization).
