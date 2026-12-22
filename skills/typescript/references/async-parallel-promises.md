---
title: Use Promise.all for Independent Operations
impact: HIGH
impactDescription: total wait is the slowest request instead of the sum of all requests
tags: async, promise, concurrency, waterfalls, allSettled
---

## Use Promise.all for Independent Operations

Sequential `await` statements form a waterfall: each request starts only after the previous one ends. Start independent operations together with `Promise.all()`.

**Incorrect (waits for the sum of the three requests):**

```typescript
async function loadDashboard(userId: string) {
  const user = await fetchUser(userId)
  const orders = await fetchOrders(userId)
  const notices = await fetchNotices(userId)

  return { user, orders, notices }
}
```

**Correct (waits for the slowest request):**

```typescript
async function loadDashboard(userId: string) {
  const [user, orders, notices] = await Promise.all([
    fetchUser(userId),
    fetchOrders(userId),
    fetchNotices(userId),
  ])

  return { user, orders, notices }
}
```

`Promise.all()` rejects as soon as one promise rejects. It does not cancel the others; pass an `AbortSignal` if they must stop.

**When a part may fail,** use `Promise.allSettled()`, and report the failure instead of hiding it:

```typescript
async function loadDashboard(userId: string) {
  const [user, notices] = await Promise.allSettled([fetchUser(userId), fetchNotices(userId)])

  if (user.status === 'rejected') throw user.reason // required
  if (notices.status === 'rejected') console.error('Notices failed', notices.reason) // optional

  return {
    user: user.value,
    notices: notices.status === 'fulfilled' ? notices.value : [],
  }
}
```

**Keep operations sequential when:**
- One needs the result of another
- The order of side effects matters

Reference: [MDN Promise.all](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all) · [MDN Promise.allSettled](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled)
