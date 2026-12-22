---
title: Use history:push for Navigation-Like State
impact: MEDIUM
impactDescription: enables back button for state navigation
tags: history, push, navigation, back-button, ux
---

## Use history:push for Navigation-Like State

Use `history: 'push'` when a change feels like navigation, so that Back undoes it (pagination, tabs, an open modal). The default is `'replace'`.

**Incorrect (from page 3, Back leaves the list):**

```tsx
'use client'
import { useQueryState, parseAsInteger } from 'nuqs'

export default function Pagination() {
  const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1))

  return (
    <nav>
      <button onClick={() => setPage(p => p - 1)}>Previous</button>
      <span>Page {page}</span>
      <button onClick={() => setPage(p => p + 1)}>Next</button>
    </nav>
  )
}
```

**Correct (from page 3, Back shows page 2):**

```tsx
'use client'
import { useQueryState, parseAsInteger } from 'nuqs'

export default function Pagination() {
  const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1).withOptions({
    history: 'push'
  }))

  return (
    <nav>
      <button disabled={page <= 1} onClick={() => setPage(p => p - 1)}>Previous</button>
      <span>Page {page}</span>
      <button onClick={() => setPage(p => p + 1)}>Next</button>
    </nav>
  )
}
```

Set it per parameter, not as an adapter-wide default: each update of each key would add a history entry.

**A call can override the mode:**

```tsx
const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1).withOptions({
  history: 'push'
}))

setPage(5) // new history entry
setPage(1, { history: 'replace' }) // a reset is not a step to go back to
```

Reference: [nuqs History Option](https://nuqs.dev/docs/options#history)
