---
title: Use flatMap to Map and Filter in One Pass
impact: LOW-MEDIUM
impactDescription: one pass, no null in the result type
tags: javascript, arrays, flatMap, filter, performance
---

## Use flatMap to Map and Filter in One Pass

**Impact: LOW-MEDIUM (one pass, no null in the result type)**

Chaining `.map().filter(Boolean)` iterates twice, and TypeScript keeps `null` in the result type. Use `.flatMap()` to transform and filter in a single pass.

**Incorrect (2 iterations, the type is `(string | null)[]`):**

```typescript
const userNames = users
  .map(user => user.isActive ? user.name : null)
  .filter(Boolean)
```

**Correct (1 iteration, the type is `string[]`):**

```typescript
const userNames = users.flatMap(user =>
  user.isActive ? [user.name] : []
)
```

**More examples:**

```typescript
// Extract valid emails from responses
// Before
const emails = responses
  .map(r => r.success ? r.data.email : null)
  .filter(Boolean)

// After
const emails = responses.flatMap(r =>
  r.success ? [r.data.email] : []
)

// Parse and filter valid numbers
// Before
const numbers = strings
  .map(s => parseInt(s, 10))
  .filter(n => !isNaN(n))

// After
const numbers = strings.flatMap(s => {
  const n = parseInt(s, 10)
  return isNaN(n) ? [] : [n]
})
```

The callback returns a small array for each item, so `.flatMap()` is not much faster. In a measured hot path, use a `for...of` loop with `push()`.

**When to use:**
- Transforming items while filtering some out
- Conditional mapping where some inputs produce no output
- Parsing/validating where invalid inputs should be skipped
