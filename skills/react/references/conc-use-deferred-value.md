---
title: Use useDeferredValue for Derived Expensive Values
impact: MEDIUM
impactDescription: typing stays responsive while many slow components re-render
tags: conc, useDeferredValue, concurrent, performance
---

## Use useDeferredValue for Derived Expensive Values

Use `useDeferredValue` when a value causes an expensive re-render. React first re-renders with the old deferred value, then renders the new value in the background. A keystroke can interrupt that render between two components, but not inside one. Wrap the slow child in `memo`, or let React Compiler do it: otherwise the child also re-renders in the first, urgent pass.

**Incorrect (expensive derived render blocks UI):**

```typescript
function SearchPage() {
  const [query, setQuery] = useState('')

  return (
    <div>
      <input
        aria-label="Search"
        value={query}
        onChange={e => setQuery(e.target.value)}
      />
      {/* Each keystroke waits until every row has rendered */}
      <SearchResults query={query} />
    </div>
  )
}

function SearchResults({ query }: { query: string }) {
  // ResultRow is slow: it matches and highlights one item
  return <ul>{allItems.map(item => <ResultRow key={item.id} item={item} query={query} />)}</ul>
}
```

**Correct (deferred value for expensive child):**

```typescript
import { memo, useDeferredValue, useState } from 'react'

function SearchPage() {
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)
  const isStale = query !== deferredQuery

  return (
    <div>
      <input
        aria-label="Search"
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
  return <ul>{allItems.map(item => <ResultRow key={item.id} item={item} query={query} />)}</ul>
})
```

**Limit:** one long function call, such as `allItems.filter(slowMatch)` in `useMemo`, still blocks input until it returns. Split the work over row components as above, or move it to a Web Worker.

Use `useTransition` when you control the state update, and `useDeferredValue` when you only receive the value. `useDeferredValue` defers rendering, not network requests: a fetch per value still runs.

Reference: [useDeferredValue](https://react.dev/reference/react/useDeferredValue)
