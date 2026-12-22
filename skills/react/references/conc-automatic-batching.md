---
title: Leverage Automatic Batching for Fewer Renders
impact: MEDIUM
impactDescription: one render for related state updates, without manual wrappers
tags: conc, batching, automatic, performance
---

## Leverage Automatic Batching for Fewer Renders

React batches state updates into one render when no `await` separates them, also in promises, timers, and native event handlers. Do not add wrappers that defeat this.

**Incorrect (each `flushSync` forces its own render):**

```typescript
import { flushSync } from 'react-dom'

function handleClick() {
  // Don't do this - breaks automatic batching
  flushSync(() => {
    setCount(c => c + 1)
  })
  flushSync(() => {
    setFlag(f => !f)
  })
}
// Two renders instead of one
```

**Correct (letting React batch automatically):**

```typescript
function handleClick() {
  // React batches these - single render
  setCount(c => c + 1)
  setFlag(f => !f)
}

async function handleSubmit() {
  const data = await fetchData()
  // Updates after an await are batched with each other
  setData(data)
  setLoading(false)
  setError(null)
}
// Single render for all three updates
```

**When flushSync is appropriate:**

```typescript
function handleInput(e: React.ChangeEvent<HTMLInputElement>) {
  // Rare: the DOM must be up to date before the next line runs
  flushSync(() => {
    setResults(search(e.target.value))
  })
  scrollToLastResult()
}
```

`flushSync` is a last resort: it can hurt performance and can force pending Suspense boundaries to show their fallback.

Reference: [flushSync](https://react.dev/reference/react-dom/flushSync)
