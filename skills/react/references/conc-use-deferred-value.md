---
title: Use useDeferredValue for Derived Expensive Values
impact: MEDIUM
impactDescription: typing stays responsive while a slow child re-renders
tags: conc, useDeferredValue, concurrent, performance
---

## Use useDeferredValue for Derived Expensive Values

Use `useDeferredValue` to defer updates to derived values that trigger expensive re-renders. React first re-renders with the old deferred value, then renders the new value in the background, where the next keystroke can interrupt it. Wrap the slow child in `memo`: without it, the child also re-renders in the first, urgent pass. React Compiler does this for you.

**Incorrect (expensive derived render blocks UI):**

```typescript
function SearchPage() {
  const [query, setQuery] = useState('')

  return (
    <div>
      <input
        value={query}
        onChange={e => setQuery(e.target.value)}
      />
      {/* Each keystroke waits for SearchResults to render */}
      <SearchResults query={query} />
    </div>
  )
}

function SearchResults({ query }: { query: string }) {
  // Expensive computation runs on every character typed
  const results = useMemo(() => searchDatabase(query), [query])
  return <ResultsList results={results} />
}
```

**Correct (deferred value for expensive child):**

```typescript
import { memo, useDeferredValue, useMemo, useState } from 'react'

function SearchPage() {
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)
  const isStale = query !== deferredQuery

  return (
    <div>
      <input
        value={query}
        onChange={e => setQuery(e.target.value)}
      />
      <div style={{ opacity: isStale ? 0.7 : 1 }}>
        <SearchResults query={deferredQuery} />
      </div>
    </div>
  )
}

// memo skips the urgent render, where deferredQuery has not changed yet
const SearchResults = memo(function SearchResults({ query }: { query: string }) {
  const results = useMemo(() => searchDatabase(query), [query])
  return <ResultsList results={results} />
})
// Input updates immediately, results catch up in an interruptible render
```

**Difference from useTransition:**
- `useTransition` - You control when transition starts
- `useDeferredValue` - React controls when value updates
- Use `useDeferredValue` when you don't control the state update

`useDeferredValue` defers rendering, not network requests: a fetch per value still runs.

Reference: [useDeferredValue](https://react.dev/reference/react/useDeferredValue)
