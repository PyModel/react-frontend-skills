---
title: Use Functional Updates for State Derived from Previous Value
impact: HIGH
impactDescription: prevents lost updates from a stale closure
tags: state, functional-updates, closures, setState, increment
---

## Use Functional Updates for State Derived from Previous Value

When the new state depends on the previous state (incrementing, toggling, appending), use functional updates. The value in the closure is from the last render.

**Incorrect (stale closure: +2 adds 1):**

```tsx
'use client'
import { useQueryState, parseAsInteger } from 'nuqs'

export default function Counter() {
  const [count, setCount] = useQueryState('count', parseAsInteger.withDefault(0))

  const incrementTwice = () => {
    setCount(count + 1)
    setCount(count + 1) // same `count` as the line above
  }

  return <button onClick={incrementTwice}>+2</button>
}
```

**Correct (functional update):**

```tsx
'use client'
import { useQueryState, parseAsInteger } from 'nuqs'

export default function Counter() {
  const [count, setCount] = useQueryState('count', parseAsInteger.withDefault(0))

  const incrementTwice = () => {
    setCount(c => c + 1)
    setCount(c => c + 1) // gets the result of the line above
  }

  return <button onClick={incrementTwice}>+2</button>
}
```

**More examples:**

```tsx
// Toggle boolean
const [enabled, setEnabled] = useQueryState('enabled', parseAsBoolean.withDefault(false))
setEnabled(e => !e)

// Append to array
const [tags, setTags] = useQueryState(
  'tags',
  parseAsArrayOf(parseAsString).withDefault([])
)
setTags(t => [...t, 'new-tag'])

// Remove from array
setTags(t => t.filter(tag => tag !== 'remove-me'))
```

Reference: [nuqs Basic usage](https://nuqs.dev/docs/basic-usage)
