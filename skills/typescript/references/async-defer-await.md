---
title: Await Only Where the Value Is Needed
impact: HIGH
impactDescription: paths that do not use a result do not wait for it
tags: async, await, early-return, branching, unhandled-rejections
---

## Await Only Where the Value Is Needed

Every `await` delays the code after it. Do the cheap checks first, return early, and await a value only in the branch that uses it.

**Incorrect (every caller waits for data that only express orders use):**

```typescript
async function quoteShipping(order: Order): Promise<number> {
  const rates = await fetchCourierRates(order.region)

  if (order.items.length === 0) return 0
  if (order.priority !== 'express') return STANDARD_SHIPPING

  return rates.express
}
```

**Correct (the request runs only on the express path):**

```typescript
async function quoteShipping(order: Order): Promise<number> {
  if (order.items.length === 0) return 0
  if (order.priority !== 'express') return STANDARD_SHIPPING

  const rates = await fetchCourierRates(order.region)
  return rates.express
}
```

**Do not start a promise early and await it later.** If it rejects while you await something else, nothing handles the rejection yet, and Node.js ends the process by default:

```typescript
// Incorrect: a failed settings request is unhandled while fetchUser is pending
async function loadContent(userId: string) {
  const settingsPromise = fetchSettings(userId)
  const user = await fetchUser(userId)
  const orders = await fetchOrders(user.id)
  return { user, orders, settings: await settingsPromise }
}
```

```typescript
// Correct: the same overlap, and Promise.all handles every rejection
async function loadContent(userId: string) {
  const loadUserOrders = async () => {
    const user = await fetchUser(userId)
    return { user, orders: await fetchOrders(user.id) }
  }
  const [{ user, orders }, settings] = await Promise.all([loadUserOrders(), fetchSettings(userId)])
  return { user, orders, settings }
}
```

When a request must start before the code that uses it, for example to preload a function wrapped in React `cache()`, attach a handler in the same step: `void load(id).catch(() => {})`. A later `await load(id)` gets the same promise and still throws.

Reference: [Node.js unhandled rejections](https://nodejs.org/api/process.html#event-unhandledrejection)
