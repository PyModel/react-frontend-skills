---
title: Call Hooks in a Client Component Below Suspense
impact: CRITICAL
impactDescription: prevents two next build failures
tags: setup, use-client, server-components, client-components, suspense
---

## Call Hooks in a Client Component Below Suspense

`useQueryState` and `useQueryStates` need `'use client'`. In the App Router they read `useSearchParams`, so a page that Next.js prerenders also needs a `<Suspense>` boundary above the component. `'use client'` on the page does not replace the boundary.

**Incorrect (`next build` fails: `useSearchParams()` should be wrapped in a suspense boundary):**

```tsx
// app/search/page.tsx
'use client'

import { useQueryState } from 'nuqs'

export default function SearchPage() {
  const [query, setQuery] = useQueryState('q')

  return <input value={query ?? ''} onChange={e => setQuery(e.target.value)} />
}
```

**Correct (the page stays a Server Component, the input is a client file):**

```tsx
// app/search/page.tsx
import { Suspense } from 'react'
import { SearchInput } from './search-input'

export default function SearchPage() {
  return (
    <>
      <h1>Search</h1>
      <Suspense fallback={<input aria-label="Search" disabled />}>
        <SearchInput />
      </Suspense>
    </>
  )
}

// app/search/search-input.tsx
'use client'

import { useQueryState } from 'nuqs'

export function SearchInput() {
  const [query, setQuery] = useQueryState('q')

  return <input aria-label="Search" value={query ?? ''} onChange={e => setQuery(e.target.value)} />
}
```

To read search params in a Server Component, see [server-search-params-cache](server-search-params-cache.md).

Reference: [nuqs Troubleshooting](https://nuqs.dev/docs/troubleshooting#client-components-need-to-be-wrapped-in-a-suspense-boundary)
