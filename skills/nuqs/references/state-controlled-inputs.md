---
title: Handle Controlled Input Value Properly
impact: MEDIUM
impactDescription: a cleared parameter also clears the input
tags: state, controlled-inputs, forms, null-handling, react
---

## Handle Controlled Input Value Properly

A controlled input needs a string `value`. nuqs returns `null` when the parameter is absent, and React treats `value={null}` as uncontrolled. Give the input a fallback.

**Incorrect (after `setQuery(null)` the input still shows the old text):**

```tsx
'use client'
import { useQueryState } from 'nuqs'

export default function SearchBox() {
  const [query, setQuery] = useQueryState('q')
  // query is string | null

  return (
    <input
      value={query} // type error, and a React warning at run time
      onChange={e => setQuery(e.target.value)}
    />
  )
}
```

**Correct (fallback value):**

```tsx
'use client'
import { useQueryState } from 'nuqs'

export default function SearchBox() {
  const [query, setQuery] = useQueryState('q')

  return (
    <input
      aria-label="Search"
      value={query ?? ''}
      onChange={e => setQuery(e.target.value || null)}
    />
  )
}
```

**Alternative (withDefault):**

```tsx
'use client'
import { useQueryState, parseAsString } from 'nuqs'

export default function SearchBox() {
  const [query, setQuery] = useQueryState('q', parseAsString.withDefault(''))
  // query is string (never null)

  return (
    <input
      aria-label="Search"
      value={query}
      onChange={e => setQuery(e.target.value)}
    />
  )
}
```

**For select elements:**

```tsx
const [sort, setSort] = useQueryState(
  'sort',
  parseAsStringLiteral(['asc', 'desc'] as const).withDefault('asc')
)

<select aria-label="Sort order" value={sort} onChange={e => setSort(e.target.value as typeof sort)}>
  <option value="asc">Ascending</option>
  <option value="desc">Descending</option>
</select>
```

Reference: [React Controlled Components](https://react.dev/reference/react-dom/components/input#controlling-an-input-with-a-state-variable)
