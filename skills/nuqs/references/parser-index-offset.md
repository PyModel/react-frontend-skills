---
title: Use parseAsIndex for 1-Based URL Display
impact: MEDIUM
impactDescription: the offset is in one place, not at each array access
tags: parser, parseAsIndex, pagination, zero-indexed, one-indexed
---

## Use parseAsIndex for 1-Based URL Display

Arrays start at 0, but a URL for people starts at page 1. `parseAsIndex` adds 1 when it writes the URL and subtracts 1 when it reads it. Use it when the code needs an index or an offset. When the code uses the page number itself, for example for an API that starts at page 1, keep `parseAsInteger`.

**Incorrect (each array access must remember `- 1`):**

```tsx
'use client'
import { useQueryState, parseAsInteger } from 'nuqs'

export default function Pagination() {
  const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1))
  // URL: ?page=2, array index: page - 1

  const items = ['a', 'b', 'c', 'd', 'e']
  const currentItem = items[page - 1]

  return (
    <div>
      <p>Page {page}: {currentItem}</p>
      <button onClick={() => setPage(p => p + 1)}>Next</button>
    </div>
  )
}
```

**Correct (state is the array index):**

```tsx
'use client'
import { useQueryState, parseAsIndex } from 'nuqs'

export default function Pagination() {
  const [pageIndex, setPageIndex] = useQueryState(
    'page',
    parseAsIndex.withDefault(0)
  )
  // URL: ?page=2, state: 1

  const items = ['a', 'b', 'c', 'd', 'e']
  const currentItem = items[pageIndex]

  return (
    <div>
      <p>Page {pageIndex + 1}: {currentItem}</p>
      <button disabled={pageIndex >= items.length - 1} onClick={() => setPageIndex(i => i + 1)}>
        Next
      </button>
    </div>
  )
}
```

`?page=0` gives `-1`. Clamp the index when the value goes to a query.

Reference: [nuqs parseAsIndex](https://nuqs.dev/docs/parsers/built-in#index)
