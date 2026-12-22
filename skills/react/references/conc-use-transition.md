---
title: Use useTransition for Non-Blocking Updates
impact: MEDIUM
impactDescription: keeps UI responsive while a slow update renders
tags: conc, useTransition, concurrent, non-blocking
---

## Use useTransition for Non-Blocking Updates

Wrap expensive state updates in `startTransition` to keep the UI responsive. React will interrupt the transition if higher-priority updates occur.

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
      <input value={query} onChange={e => handleSearch(e.target.value)} />
      {/* Slow to render: the next keystroke waits for it */}
      <ResultsList results={results} />
    </div>
  )
}
```

**Correct (non-blocking with useTransition):**

```typescript
import { useState, useTransition } from 'react'

function SearchResults() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Item[]>([])
  const [isPending, startTransition] = useTransition()

  function handleSearch(value: string) {
    setQuery(value)  // Urgent - the input updates immediately
    startTransition(() => {
      // filterResults runs synchronously right here. Only the re-render
      // triggered by setResults is non-blocking and can be interrupted.
      const filtered = filterResults(allItems, value)
      setResults(filtered)
    })
  }

  return (
    <div>
      <input value={query} onChange={e => handleSearch(e.target.value)} />
      {isPending && <Spinner />}
      <ResultsList results={results} />
    </div>
  )
}
// Typing interrupts the background render of ResultsList
```

If filtering itself is the expensive part, filter during render from a deferred value (`useDeferredValue(query)`), so that it runs in the background render too.

After an `await` inside the callback, wrap the state update in another `startTransition`; React does not mark it as a Transition otherwise.

Separate `startTransition` calls render independently: a slow, suspended transition does not hold up an unrelated one. Updates inside the same `startTransition` callback still commit together, so put updates that must appear together in one callback.

**When to use:**
- Filtering large lists
- Tab switches with heavy content
- Route transitions
- Any expensive re-render that shouldn't block input
