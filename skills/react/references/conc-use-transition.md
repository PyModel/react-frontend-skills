---
title: Use useTransition for Non-Blocking Updates
impact: MEDIUM
impactDescription: keeps UI responsive while a slow update renders
tags: conc, useTransition, concurrent, non-blocking
---

## Use useTransition for Non-Blocking Updates

Wrap a state update that renders slowly in `startTransition`. Input can then interrupt the render between two components, but not inside one function call. Wrap the slow child in `memo`, or let React Compiler do it: otherwise the urgent render of each keystroke renders the child too.

**Incorrect (rendering the long list blocks typing):**

```typescript
function SearchResults() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Item[]>([])

  function handleSearch(value: string) {
    setQuery(value)
    setResults(filterResults(allItems, value))
  }

  return (
    <div>
      <input aria-label="Search" value={query} onChange={e => handleSearch(e.target.value)} />
      {/* Slow to render: the next keystroke waits for it */}
      <ResultsList results={results} />
    </div>
  )
}
```

**Correct (non-blocking with useTransition):**

```typescript
import { memo, useState, useTransition } from 'react'

function SearchResults() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Item[]>([])
  const [isPending, startTransition] = useTransition()

  function handleSearch(value: string) {
    setQuery(value)  // Urgent - the input updates immediately
    startTransition(() => {
      // filterResults runs right here and blocks; only the re-render is interruptible
      setResults(filterResults(allItems, value))
    })
  }

  return (
    <div>
      <input aria-label="Search" value={query} onChange={e => handleSearch(e.target.value)} />
      {isPending && <Spinner />}
      <ResultsList results={results} />
    </div>
  )
}

// memo skips the urgent render, where results has not changed yet
const ResultsList = memo(function ResultsList({ results }: { results: Item[] }) {
  return <ul>{results.map(item => <ResultRow key={item.id} item={item} />)}</ul>
})
```

If the filter itself is slow, a Transition does not help. Match inside each row component (see `conc-use-deferred-value`), or filter in a Web Worker.

After an `await` inside the callback, wrap the state update in another `startTransition`; React does not mark it as a Transition otherwise.

Separate `startTransition` calls render independently: a slow, suspended transition does not hold up an unrelated one. Updates inside the same `startTransition` callback still commit together, so put updates that must appear together in one callback.