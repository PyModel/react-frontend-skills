---
title: Prevent Waterfall Chains in API Routes
impact: CRITICAL
impactDescription: removes sequential round trips
tags: api-routes, server-actions, waterfalls, parallelization
---

## Prevent Waterfall Chains in API Routes

In API routes and Server Actions, check the session first, then run independent operations together.

**Incorrect (data waits for config, which it does not need):**

```typescript
export async function GET(request: Request) {
  const session = await auth()
  if (!session) return new Response('Unauthorized', { status: 401 })
  const config = await fetchConfig()
  const data = await fetchData(session.user.id)
  return Response.json({ data, config })
}
```

**Correct (config and data run together):**

```typescript
export async function GET(request: Request) {
  const session = await auth()
  if (!session) return new Response('Unauthorized', { status: 401 })
  const [config, data] = await Promise.all([fetchConfig(), fetchData(session.user.id)])
  return Response.json({ data, config })
}
```

Pass every started promise to `Promise.all` in the same step. If you start a promise, then `await` another one first, an early rejection has no handler, and Node.js reports an unhandled rejection.

For operations with more complex dependency chains, use `better-all` to automatically maximize parallelism (see Dependency-Based Parallelization).
