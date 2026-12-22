---
title: Define Shared Parsers in Dedicated File
impact: HIGH
impactDescription: prevents a different type or default for the same key
tags: setup, parsers, organization, reusability, client-server
---

## Define Shared Parsers in Dedicated File

Define the parsers of a page once, in a file that server and client code import. Two definitions of one key drift apart, and TypeScript cannot compare them. Hooks on the same key also share the last value that was set, even when their parsers differ, so one of them receives the wrong type.

**Incorrect (the server shows page 1, the client shows page 0):**

```tsx
// app/search/page.tsx
import { createLoader, parseAsInteger } from 'nuqs/server'

const loadSearchParams = createLoader({ page: parseAsInteger.withDefault(1) })

// components/pagination.tsx
'use client'
import { useQueryState, parseAsInteger } from 'nuqs'

export function Pagination() {
  const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(0))

  return <button onClick={() => setPage(p => p + 1)}>Page {page}</button>
}
```

**Correct (one definition):**

```tsx
// lib/search-params.ts
import { createLoader, parseAsInteger, parseAsString } from 'nuqs/server' // also works in client files

export const searchParams = {
  q: parseAsString.withDefault(''),
  // The server renders the results, so a new page must reach it (see server-shallow-false)
  page: parseAsInteger.withDefault(1).withOptions({ shallow: false })
}

export const loadSearchParams = createLoader(searchParams)

// components/pagination.tsx
'use client'
import { useQueryState } from 'nuqs'
import { searchParams } from '@/lib/search-params'

export function Pagination() {
  const [page, setPage] = useQueryState('page', searchParams.page)

  return <button onClick={() => setPage(p => p + 1)}>Page {page}</button>
}
```

If several components use the same keys, export a hook such as `useSearchFilters()` that calls `useQueryStates(searchParams)`.

Reference: [nuqs Tips and tricks](https://nuqs.dev/docs/tips-tricks)
