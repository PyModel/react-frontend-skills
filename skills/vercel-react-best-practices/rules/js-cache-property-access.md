---
title: Cache Property Access in Loops
impact: LOW-MEDIUM
impactDescription: runs a getter or Proxy trap once instead of once per iteration
tags: javascript, loops, optimization, caching
---

## Cache Property Access in Loops

Read a property once before the loop when the read runs code: a getter, a `Proxy`, or a layout property such as `offsetWidth`. Leave ordinary properties and `array.length` in the loop. JavaScript engines optimize those reads.

**Incorrect (the getter adds up all lines again for each line):**

```typescript
class Cart {
  constructor(readonly lines: { price: number }[]) {}
  get total() {
    return this.lines.reduce((sum, line) => sum + line.price, 0)
  }
}

function shares(cart: Cart) {
  return cart.lines.map((line) => line.price / cart.total)
}
```

**Correct (the getter runs once):**

```typescript
function shares(cart: Cart) {
  const total = cart.total
  return cart.lines.map((line) => line.price / total)
}
```
