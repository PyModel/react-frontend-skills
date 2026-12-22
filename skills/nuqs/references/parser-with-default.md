---
title: Use withDefault for Non-Nullable State
impact: MEDIUM
impactDescription: one fallback in the parser instead of one at each use
tags: parser, withDefault, null-safety, type-inference
---

## Use withDefault for Non-Nullable State

Without `withDefault`, query state is nullable (`T | null`), and every use needs its own fallback. `withDefault` gives one fallback and a non-nullable type. The default also replaces a value that the parser rejects.

**Incorrect (nullable state, null checks everywhere):**

```tsx
'use client'
import { useQueryState, parseAsInteger } from 'nuqs'

export default function Counter() {
  const [count, setCount] = useQueryState('count', parseAsInteger)
  // count is number | null

  return (
    <div>
      {/* Null check required */}
      <p>Count: {count ?? 0}</p>
      {/* Null check required */}
      <button onClick={() => setCount((count ?? 0) + 1)}>
        Increment
      </button>
    </div>
  )
}
```

**Correct (non-nullable with default):**

```tsx
'use client'
import { useQueryState, parseAsInteger } from 'nuqs'

export default function Counter() {
  const [count, setCount] = useQueryState(
    'count',
    parseAsInteger.withDefault(0)
  )
  // count is number (never null)

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount(c => c + 1)}>
        Increment
      </button>
    </div>
  )
}
```

The default is not written to the URL. Leave it out when "not set" has its own meaning, such as "no filter".

Reference: [nuqs withDefault](https://nuqs.dev/docs/basic-usage#default-values)
