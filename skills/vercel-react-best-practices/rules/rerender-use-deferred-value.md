---
title: Use useDeferredValue for Expensive Derived Renders
impact: MEDIUM
impactDescription: input interrupts a slow render between components
tags: rerender, useDeferredValue, optimization, concurrent
---

## Use useDeferredValue for Expensive Derived Renders

When input causes an expensive render, pass a deferred value to the slow part. React updates the input first, then renders the slow part in the background. Input can interrupt that render between two components, but not inside one.

**Incorrect (input feels laggy while filtering):**

```tsx
function Search({ items }: { items: Item[] }) {
  const [query, setQuery] = useState('')
  const filtered = items.filter(item => fuzzyMatch(item, query))

  return (
    <>
      <input aria-label="Search" value={query} onChange={e => setQuery(e.target.value)} />
      <ResultsList results={filtered} />
    </>
  )
}
```

**Correct (each row does its own match, so input waits for one row at most):**

```tsx
function Search({ items }: { items: Item[] }) {
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)
  const isStale = query !== deferredQuery

  return (
    <>
      <input aria-label="Search" value={query} onChange={e => setQuery(e.target.value)} />
      <div style={{ opacity: isStale ? 0.7 : 1 }}>
        <ResultsList items={items} query={deferredQuery} />
      </div>
    </>
  )
}

// Without memo, the urgent update of each keystroke renders the list too
const ResultsList = memo(function ResultsList({ items, query }: { items: Item[]; query: string }) {
  return <ul>{items.map(item => <ResultRow key={item.id} item={item} query={query} />)}</ul>
})

function ResultRow({ item, query }: { item: Item; query: string }) {
  return fuzzyMatch(item, query) ? <li>{item.name}</li> : null
}
```

**Limit:** a filter in `useMemo` with `deferredQuery` still blocks input until it returns. If you cannot split slow work over components, move it to a Web Worker.

Reference: [React useDeferredValue](https://react.dev/reference/react/useDeferredValue)
