---
title: Debounce Server-Bound Search Updates
impact: MEDIUM
impactDescription: avoids a server request for each intermediate search value
tags: perf, debounce, limitUrlUpdates, search, server-load
---

## Debounce Server-Bound Search Updates

For `shallow: false` searches, use nuqs' `debounce()` rate limit so the URL and server update after typing settles. The hook state still updates immediately. Prefer a call-level debounce because clearing the field or pressing Enter usually needs an immediate update.

**Incorrect (typing "react" sends a request for `r`, `re`, `rea`, ...):**

```tsx
'use client'

import { parseAsString, useQueryState } from 'nuqs'

export default function SearchBox() {
  const [query, setQuery] = useQueryState(
    'q',
    parseAsString.withDefault('').withOptions({ shallow: false })
  )

  return <input value={query} onChange={(event) => setQuery(event.target.value)} />
}
```

**Correct (rate-limit the server-bound URL update):**

```tsx
'use client'

import { useTransition } from 'react'
import {
  debounce,
  defaultRateLimit,
  parseAsString,
  useQueryState,
} from 'nuqs'

export default function SearchBox() {
  const [isPending, startTransition] = useTransition()
  const [query, setQuery] = useQueryState(
    'q',
    parseAsString.withDefault('').withOptions({
      shallow: false,
      startTransition,
    })
  )

  return (
    <>
      <label>
        Search
        <input
          value={query}
          onChange={(event) => {
            const value = event.target.value
            void setQuery(value || null, {
              limitUrlUpdates:
                value === '' ? defaultRateLimit : debounce(500),
            })
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              void setQuery(query || null, {
                limitUrlUpdates: defaultRateLimit,
              })
            }
          }}
        />
      </label>
      {isPending && <span role="status">Searching…</span>}
    </>
  )
}
```

Debouncing URL writes is intended for server-side fetching through RSCs or route loaders. If TanStack Query or another client library fetches from the hook's returned state, debounce that state before invoking the client query instead; nuqs state itself is immediate.

`useDeferredValue` defers rendering; it has no fixed delay and does not limit requests.

Reference: [nuqs debounce option](https://nuqs.dev/docs/options#debounce)
