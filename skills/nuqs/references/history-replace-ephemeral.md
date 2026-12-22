---
title: Use history:replace for Ephemeral State
impact: MEDIUM
impactDescription: Back leaves the page instead of replaying each intermediate value
tags: history, replace, ephemeral, typing, slider
---

## Use history:replace for Ephemeral State

Keep the default `history: 'replace'` for values that pass through intermediate states: typed text, sliders, live filters.

**Incorrect (typing "react" adds entries such as `r`, `rea`, `react`, and Back walks through them):**

```tsx
'use client'
import { useQueryState, parseAsString } from 'nuqs'

export default function SearchBox() {
  const [query, setQuery] = useQueryState(
    'q',
    parseAsString.withDefault('').withOptions({ history: 'push' })
  )

  return <input value={query} onChange={e => setQuery(e.target.value)} />
}
```

**Correct (one history entry, updated in place):**

```tsx
'use client'
import { useQueryState, parseAsString } from 'nuqs'

export default function SearchBox() {
  const [query, setQuery] = useQueryState('q', parseAsString.withDefault(''))

  return <input value={query} onChange={e => setQuery(e.target.value)} />
}
```

**Alternative (a submitted search is a navigation step, so push once per submit):**

```tsx
'use client'
import { useQueryState, parseAsString } from 'nuqs'

export default function SearchForm() {
  const [query, setQuery] = useQueryState('q', parseAsString.withDefault(''))

  return (
    <form
      onSubmit={e => {
        e.preventDefault()
        const text = new FormData(e.currentTarget).get('q')
        setQuery(String(text), { history: 'push' })
      }}
    >
      {/* The key resets the input when Back changes the query */}
      <input key={query} name="q" defaultValue={query} />
      <button type="submit">Search</button>
    </form>
  )
}
```

Reference: [nuqs History Option](https://nuqs.dev/docs/options#history)
