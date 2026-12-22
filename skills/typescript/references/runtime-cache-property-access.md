---
title: Hoist Loop-Invariant Work
impact: LOW-MEDIUM
impactDescription: creates an expensive object once instead of once per iteration
tags: runtime, loops, intl, regexp, profiling
---

## Hoist Loop-Invariant Work

Move work out of a loop when it gives the same result in every iteration and is expensive: `Intl` formatters, `new RegExp(...)`, parsing, layout reads. `toLocaleString()` with options builds a formatter on each call.

**Incorrect (creates a formatter for every order):**

```typescript
function formatTotals(orders: Order[]): string[] {
  return orders.map((order) =>
    order.total.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })
  )
}
```

**Correct (one formatter, reused):**

```typescript
const euro = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' })

function formatTotals(orders: Order[]): string[] {
  return orders.map((order) => euro.format(order.total))
}
```

Do not cache ordinary property reads or `array.length`. JavaScript engines optimize them, and the extra variables make the loop harder to read. Change such code only when a profile names it, for example when the property is a getter or a `Proxy` access.

Reference: [MDN toLocaleString](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/toLocaleString)
