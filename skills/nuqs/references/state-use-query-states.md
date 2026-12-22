---
title: Use useQueryStates for Related Parameters
impact: MEDIUM
impactDescription: one object and one setter for values that change together
tags: state, useQueryStates, batching, related-params
---

## Use useQueryStates for Related Parameters

When parameters form one value (coordinates, a date range, a filter set), read and write them with one `useQueryStates`. Setters called in the same tick share one URL update in both forms. The difference is that one call cannot forget a key or put one of them behind an `await`.

**Incorrect (three setters for one value; the button forgets to reset the page):**

```tsx
'use client'
import { useQueryState, parseAsInteger, parseAsString } from 'nuqs'

export function Filters() {
  const [category, setCategory] = useQueryState('category', parseAsString)
  const [brand, setBrand] = useQueryState('brand', parseAsString)
  const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1))

  const clear = () => {
    setCategory(null)
    setBrand(null)
  }

  return <button onClick={clear}>Clear {category} {brand} (page {page})</button>
}
```

**Correct (one state object):**

```tsx
'use client'
import { useQueryStates, parseAsInteger, parseAsString } from 'nuqs'

export function Filters() {
  const [filters, setFilters] = useQueryStates({
    category: parseAsString,
    brand: parseAsString,
    page: parseAsInteger.withDefault(1)
  })

  return (
    <>
      {/* The other keys keep their values */}
      <button onClick={() => setFilters({ category: 'books', page: 1 })}>Books</button>
      {/* null clears these three keys and no others */}
      <button onClick={() => setFilters(null)}>Clear {filters.category} {filters.brand}</button>
    </>
  )
}
```

Reference: [nuqs useQueryStates](https://nuqs.dev/docs/batching)
