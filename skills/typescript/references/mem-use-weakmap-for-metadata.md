---
title: Use WeakMap for Object Metadata
impact: MEDIUM
impactDescription: the entry disappears with its key, no manual cleanup
tags: mem, weakmap, metadata, garbage-collection, caching
---

## Use WeakMap for Object Metadata

A `Map` keeps its keys alive. A `WeakMap` does not: when nothing else refers to the key object, the key and its value can be collected. Use it to attach data to objects that you do not own.

**Incorrect (each element stays in memory after it leaves the page):**

```typescript
const panelState = new Map<HTMLElement, { isOpen: boolean }>()

export function registerPanel(element: HTMLElement): void {
  panelState.set(element, { isOpen: false })
  // Every code path that removes a panel must also call panelState.delete(element)
}
```

**Correct (the state goes away with the element):**

```typescript
const panelState = new WeakMap<HTMLElement, { isOpen: boolean }>()

export function registerPanel(element: HTMLElement): void {
  panelState.set(element, { isOpen: false })
}
```

**For a value computed from an object:**

```typescript
const totals = new WeakMap<Order, number>()

export function orderTotal(order: Order): number {
  let total = totals.get(order)
  if (total === undefined) {
    total = order.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
    totals.set(order, total)
  }
  return total
}
```

This works only when the object is never mutated, and when callers pass the same object. For string or number keys, use a bounded cache (see `mem-avoid-global-state`).

**Limits:** keys must be objects or non-registered symbols, and a `WeakMap` has no `size` and cannot be iterated.

Reference: [MDN WeakMap](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap)
