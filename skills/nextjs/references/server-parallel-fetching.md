---
title: Fetch Data in Parallel in Server Components
impact: HIGH
impactDescription: total wait is the slowest request instead of the sum of all requests
tags: server, parallel, data-fetching, promise-all
---

## Fetch Data in Parallel in Server Components

Start independent requests together and await them with `Promise.all()`. Consecutive `await` statements form a waterfall: each request starts only when the previous one ends.

**Incorrect (each request waits for the one before it):**

```tsx
export async function DashboardContent() {
  const user = await fetchUser()
  const orders = await fetchOrders()
  const notifications = await fetchNotifications()

  return <Dashboard user={user} orders={orders} notifications={notifications} />
}
```

**Correct (all requests start together):**

```tsx
export async function DashboardContent() {
  const [user, orders, notifications] = await Promise.all([
    fetchUser(),
    fetchOrders(),
    fetchNotifications(),
  ])

  return <Dashboard user={user} orders={orders} notifications={notifications} />
}
```

**Dependent data (await only the real dependency first):**

```tsx
export async function DashboardContent() {
  const user = await fetchUser()

  const [orders, notifications] = await Promise.all([
    fetchOrders(user.id),
    fetchNotifications(user.id),
  ])

  return <Dashboard user={user} orders={orders} notifications={notifications} />
}
```

Render the component inside `<Suspense>`. `Promise.all` rejects when one request fails; use `Promise.allSettled` when the page can render without some of the data. When sections can appear on their own, give each its own component and boundary instead (see [server-component-streaming](server-component-streaming.md)).

Reference: [Parallel data fetching](https://nextjs.org/docs/app/getting-started/fetching-data#parallel-data-fetching)
