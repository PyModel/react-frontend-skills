---
title: Call URL Hooks Low in the Component Tree
impact: MEDIUM
impactDescription: a URL change re-renders only the components that read it
tags: perf, re-renders, colocation, memo, react
---

## Call URL Hooks Low in the Component Tree

A component that calls `useQueryState` re-renders on each change, with all its children. Call the hook in the smallest component that needs the value. Two components can use the same key: nuqs keeps them in sync, so you do not need to lift the state.

**Incorrect (each keystroke re-renders the sidebar):**

```tsx
'use client'
import { useQueryState, parseAsString } from 'nuqs'

export default function SearchPage() {
  const [query, setQuery] = useQueryState('q', parseAsString.withDefault(''))

  return (
    <div>
      <input value={query} onChange={e => setQuery(e.target.value)} />
      <ResultsList query={query} />
      <ExpensiveSidebar />
    </div>
  )
}
```

**Correct (the sidebar is outside the component that reads the URL):**

```tsx
'use client'
import { useQueryState, parseAsString } from 'nuqs'

export default function SearchPage() {
  return (
    <div>
      <SearchSection />
      <ExpensiveSidebar />
    </div>
  )
}

function SearchSection() {
  const [query, setQuery] = useQueryState('q', parseAsString.withDefault(''))

  return (
    <>
      <input aria-label="Search" value={query} onChange={e => setQuery(e.target.value)} />
      <ResultsList query={query} />
    </>
  )
}
```

If the slow component must stay below the hook, React Compiler or `memo` skips it while its props do not change. In Next.js, a change to one key re-renders the hooks of all keys, so this structure matters more there.

Reference: [React memo](https://react.dev/reference/react/memo)
