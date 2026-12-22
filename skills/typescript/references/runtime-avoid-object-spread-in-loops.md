---
title: Avoid Spreading the Accumulator in a Loop
impact: MEDIUM
impactDescription: O(n) instead of O(n²) copies
tags: runtime, spread, reduce, accumulator, complexity
---

## Avoid Spreading the Accumulator in a Loop

`{ ...acc, [key]: value }` in a `reduce` copies all previous entries for each new item, so the work grows with the square of the list length. The accumulator is local: build it with `Object.fromEntries`, or change it in place.

**Incorrect (copies the whole object once per item):**

```typescript
const priceById = items.reduce<Record<string, number>>(
  (acc, item) => ({ ...acc, [item.productId]: item.price }),
  {},
)
```

**Correct (one object):**

```typescript
const priceById = Object.fromEntries(items.map((item) => [item.productId, item.price]))
```

**Correct (when each step needs logic):**

```typescript
const quantityById: Record<string, number> = {}
for (const item of items) {
  quantityById[item.productId] = (quantityById[item.productId] ?? 0) + item.quantity
}
```

The same applies to arrays: `[...acc, item]` and `acc.concat(item)` in a loop are also O(n²). Use `push`, `map`, `filter` or `flatMap`.

One spread per item is fine: `orders.map((order) => ({ ...order, tax }))` copies each order once. Do not replace it with a hand-written list of properties, which silently drops fields that you add later.

Reference: [Biome noAccumulatingSpread](https://biomejs.dev/linter/rules/no-accumulating-spread/)
