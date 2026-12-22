---
title: Fetch Independent Data in Parallel
impact: HIGH
impactDescription: a page waits for its slowest request, not for the sum of all
tags: query, parallel, performance, waterfall
---

## Fetch Independent Data in Parallel

The page combines several features, so it is also the place where their requests can start together. An `await` before the next request makes a waterfall. So does a feature that loads its data only after its parent has rendered.

**Incorrect (each request waits for the one before):**

```typescript
export async function DashboardPage({ userId }: { userId: string }) {
  const user = await getUser(userId)
  const orders = await getOrders(userId)
  const messages = await getMessages(userId)

  return <Dashboard user={user} orders={orders} messages={messages} />
}
```

**Correct (all start at once):**

```typescript
export async function DashboardPage({ userId }: { userId: string }) {
  const [user, orders, messages] = await Promise.all([
    getUser(userId),
    getOrders(userId),
    getMessages(userId),
  ])

  return <Dashboard user={user} orders={orders} messages={messages} />
}
```

**Correct (separate sections, each appears when it is ready):**

```typescript
export function DashboardPage({ userId }: { userId: string }) {
  return (
    <>
      <Suspense fallback={<OrdersSkeleton />}>
        <RecentOrders userId={userId} />
      </Suspense>
      <Suspense fallback={<MessagesSkeleton />}>
        <Inbox userId={userId} />
      </Suspense>
    </>
  )
}
```

**With TanStack Query,** several `useQuery` calls in one component run in parallel. Several `useSuspenseQuery` calls do not: use `useSuspenseQueries`, or start the queries in the route loader.

`Promise.all` rejects when one request fails. If the page can work without a part, give this part its own error boundary.

Reference: [React - Suspense](https://react.dev/reference/react/Suspense) · [TanStack Query - request waterfalls](https://tanstack.com/query/latest/docs/framework/react/guides/request-waterfalls)
