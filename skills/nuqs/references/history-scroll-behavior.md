---
title: Control Scroll Behavior on URL Changes
impact: MEDIUM
impactDescription: users keep their place on a filter change and see the top of a new page
tags: history, scroll, ux, navigation, viewport
---

## Control Scroll Behavior on URL Changes

By default, nuqs does not scroll when it changes the URL. Set `scroll: true` only for changes that replace the main content, such as pagination.

**Incorrect (each filter change moves the user to the top):**

```tsx
'use client'
import { useQueryState, parseAsString } from 'nuqs'

export default function FilterPanel() {
  const [filter, setFilter] = useQueryState('filter', parseAsString.withDefault('').withOptions({
    scroll: true
  }))

  return (
    <select value={filter} onChange={e => setFilter(e.target.value)}>
      <option value="">All</option>
      <option value="active">Active</option>
    </select>
  )
}
```

**Correct (no scroll for filters, scroll for pagination):**

```tsx
'use client'
import { useQueryState, parseAsString, parseAsInteger } from 'nuqs'

export default function SearchPage() {
  // No scroll for filters - user stays in place
  const [filter, setFilter] = useQueryState('filter', parseAsString.withDefault(''))

  // Scroll for pagination - user sees new content from top
  const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1).withOptions({
    scroll: true,
    history: 'push'
  }))

  return (
    <div>
      <select
        aria-label="Status"
        value={filter}
        onChange={e => {
          setFilter(e.target.value)
          setPage(null, { scroll: false, history: 'replace' }) // a new filter starts at page 1
        }}
      >
        <option value="">All</option>
        <option value="active">Active</option>
      </select>
      <button onClick={() => setPage(p => p + 1)}>Next Page</button>
    </div>
  )
}
```

Reference: [nuqs Scroll Option](https://nuqs.dev/docs/options#scroll)
