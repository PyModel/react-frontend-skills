---
title: Use Set and Map for Repeated Lookups
impact: LOW-MEDIUM
impactDescription: O(1) per lookup instead of O(n)
tags: runtime, set, map, lookup, complexity
---

## Use Set and Map for Repeated Lookups

`includes()` and `find()` scan the array on each call. Inside a loop over another list, the total is O(n × m). Build a `Set` or `Map` once, then look up in O(1).

**Incorrect (scans all orders for every user):**

```typescript
function usersWithOrders(users: User[], orders: Order[]): User[] {
  return users.filter((user) => orders.some((order) => order.customerId === user.id))
}
```

**Correct (one pass over each list):**

```typescript
function usersWithOrders(users: User[], orders: Order[]): User[] {
  const customerIds = new Set(orders.map((order) => order.customerId))
  return users.filter((user) => customerIds.has(user.id))
}
```

**When you need the object, not only the answer:**

```typescript
const userById = new Map(users.map((user) => [user.id, user]))

const customers = orders.map((order) => userById.get(order.customerId))
```

**Keep the array when:**
- It is a short fixed list, such as four roles
- You look up once: building the `Set` already scans the list

Reference: [MDN Set](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set#performance)
