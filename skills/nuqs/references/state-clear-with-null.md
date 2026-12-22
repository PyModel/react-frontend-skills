---
title: Clear URL Parameters with null
impact: MEDIUM
impactDescription: the key leaves the URL and the state returns to its default
tags: state, null, clear, url-cleanup, reset
---

## Clear URL Parameters with null

To remove a parameter from the URL, set it to `null`. An empty string or `0` is a value and stays in the URL, unless it equals the parser's default.

**Incorrect (the URL keeps an empty `?q=`):**

```tsx
'use client'
import { useQueryState } from 'nuqs'

export default function SearchBox() {
  const [query, setQuery] = useQueryState('q')

  const clear = () => setQuery('')

  return (
    <div>
      <input value={query ?? ''} onChange={e => setQuery(e.target.value)} />
      <button onClick={clear}>Clear</button>
    </div>
  )
}
```

**Correct (null removes parameter):**

```tsx
'use client'
import { useQueryState } from 'nuqs'

export default function SearchBox() {
  const [query, setQuery] = useQueryState('q')

  const clear = () => setQuery(null)

  return (
    <div>
      <input
        aria-label="Search"
        value={query ?? ''}
        onChange={e => setQuery(e.target.value || null)}
      />
      <button onClick={clear}>Clear</button>
    </div>
  )
}
```

**With a default, `null` returns the state to it:**

```tsx
const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1))

setPage(null) // no ?page in the URL, page is 1
```

Reference: [nuqs Basic usage](https://nuqs.dev/docs/basic-usage#default-values)
