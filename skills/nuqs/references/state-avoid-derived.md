---
title: Avoid Derived State from URL Parameters
impact: HIGH
impactDescription: prevents a stale UI after Back, Forward and updates from other components
tags: state, derived-state, back-button, popstate, single-source-of-truth
---

## Avoid Derived State from URL Parameters

Do not copy URL state into `useState`. nuqs updates the hook when the user goes back or forward and when another component sets the key. A copy misses these changes.

**Incorrect (after Back, the URL says page 2 and the text says page 3):**

```tsx
'use client'
import { useState } from 'react'
import { useQueryState, parseAsInteger } from 'nuqs'

export function Pagination() {
  const [urlPage, setUrlPage] = useQueryState(
    'page',
    parseAsInteger.withDefault(1).withOptions({ history: 'push' })
  )
  const [page, setPage] = useState(urlPage)

  const next = () => {
    setPage(page + 1)
    setUrlPage(page + 1)
  }

  return <button onClick={next}>Page {page}</button>
}
```

**Correct (the hook is the only state, the rest is computed during render):**

```tsx
'use client'
import { useQueryState, parseAsInteger } from 'nuqs'

const PAGE_SIZE = 10

export function Pagination() {
  const [page, setPage] = useQueryState(
    'page',
    parseAsInteger.withDefault(1).withOptions({ history: 'push' })
  )
  const firstRow = (page - 1) * PAGE_SIZE + 1

  return <button onClick={() => setPage(p => p + 1)}>Page {page}, from row {firstRow}</button>
}
```

An effect that copies the value back into `useState` renders the stale value first. A search input needs no local copy either: the hook state updates at once, only the URL write is delayed ([perf-debounce-search](perf-debounce-search.md)).

Reference: [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect#updating-state-based-on-props-or-state)
