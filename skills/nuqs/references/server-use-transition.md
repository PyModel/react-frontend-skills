---
title: Integrate useTransition for Loading States
impact: MEDIUM
impactDescription: shows that the server is rendering the new result
tags: server, useTransition, loading, pending, streaming
---

## Integrate useTransition for Loading States

With `shallow: false`, the hook state changes at once, but the server-rendered part keeps the old result until the response arrives. Pass `startTransition` from `useTransition` to the hook to get `isPending` for that time.

**Incorrect (the old results stay on screen with no sign of the update):**

```tsx
'use client'
import { useQueryState, parseAsString } from 'nuqs'

export function CategoryFilter() {
  const [category, setCategory] = useQueryState(
    'category',
    parseAsString.withDefault('').withOptions({ shallow: false })
  )

  return (
    <select value={category} onChange={e => setCategory(e.target.value)}>
      <option value="">All</option>
      <option value="books">Books</option>
    </select>
  )
}
```

**Correct (pending state):**

```tsx
'use client'
import { useTransition } from 'react'
import { useQueryState, parseAsString } from 'nuqs'

export function CategoryFilter() {
  const [isPending, startTransition] = useTransition()
  const [category, setCategory] = useQueryState(
    'category',
    parseAsString.withDefault('').withOptions({ shallow: false, startTransition })
  )

  return (
    <>
      <select aria-label="Category" value={category} onChange={e => setCategory(e.target.value)}>
        <option value="">All</option>
        <option value="books">Books</option>
      </select>
      {isPending && <span role="status">Updating results...</span>}
    </>
  )
}
```

`startTransition` does not set `shallow: false` for you. Do not disable the control while `isPending` is true: the user loses keyboard focus.

Reference: [nuqs Transitions](https://nuqs.dev/docs/options#transitions)
