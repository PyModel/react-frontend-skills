---
title: Call parse() Before get() in Server Components
impact: HIGH
impactDescription: prevents the "Empty search params cache" error
tags: server, parse, get, createSearchParamsCache, initialization
---

## Call parse() Before get() in Server Components

A cache from `createSearchParamsCache` is empty until `parse()` runs. `get()` and `all()` throw on an empty cache. Await `parse()` in a component above all components that call `get()`.

**Incorrect (`get()` throws `Empty search params cache`, NUQS-500):**

```tsx
// app/search/page.tsx
import { searchParamsCache } from '@/lib/search-params'

function ResultsHeader() {
  return <h1>Results for {searchParamsCache.get('q')}</h1>
}

export default function SearchPage() {
  return <ResultsHeader />
}
```

**Correct (the parent parses, then renders the readers):**

```tsx
// app/search/page.tsx
import { Suspense } from 'react'
import type { SearchParams } from 'nuqs/server'
import { searchParamsCache } from '@/lib/search-params'

type Props = {
  searchParams: Promise<SearchParams>
}

export default function SearchPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<p>Loading results...</p>}>
      <Search searchParams={searchParams} />
    </Suspense>
  )
}

async function Search({ searchParams }: Props) {
  await searchParamsCache.parse(searchParams)

  return <ResultsHeader />
}

function ResultsHeader() {
  return <h1>Results for {searchParamsCache.get('q')}</h1>
}
```

A component beside `Search` can render before `parse()` finishes, so it must not call `get()`.

Reference: [nuqs Server Cache](https://nuqs.dev/docs/server-side#cache)
