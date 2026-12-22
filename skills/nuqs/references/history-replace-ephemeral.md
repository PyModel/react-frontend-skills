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

  return <input aria-label="Search" value={query} onChange={e => setQuery(e.target.value)} />
}
```

**Alternative (a submitted search is a navigation step, so push once per submit):**

```tsx
'use client'
import { useQueryState, parseAsString } from 'nuqs'

export default function SearchForm() {
  const [query, setQuery] = useQueryState('q', parseAsString.withDefault(''))

  return (
    <form action={data => void setQuery(String(data.get('q')), { history: 'push' })}>
      {/* React resets the form after an action, so the input follows defaultValue, also on Back */}
      <input aria-label="Search" name="q" defaultValue={query} />
      <button type="submit">Search</button>
    </form>
  )
}
```

Reference: [nuqs History Option](https://nuqs.dev/docs/options#history)
