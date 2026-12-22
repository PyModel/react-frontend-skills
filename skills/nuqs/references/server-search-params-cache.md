---
title: Parse searchParams with createLoader or createSearchParamsCache
impact: HIGH
impactDescription: the server and the client read the URL with the same parsers
tags: server, createLoader, createSearchParamsCache, server-components, type-safety
---

## Parse searchParams with createLoader or createSearchParamsCache

In Server Components, parse `searchParams` with the parsers that the client hooks use. `createLoader` is the default choice. Use `createSearchParamsCache` when deeply nested Server Components need the values and props are not practical.

**Incorrect (hand-written parsing: `?page=abc` gives `NaN`, `?q=a&q=b` gives an array):**

```tsx
// app/search/page.tsx
type Props = {
  searchParams: Promise<{ q?: string; page?: string }>
}

async function SearchResults({ searchParams }: Props) {
  const params = await searchParams
  const query = params.q ?? ''
  const page = parseInt(params.page ?? '1', 10)

  return <Results query={query} page={page} />
}
```

**Correct (loader, below `<Suspense>` so that the rest of the page can prerender):**

```tsx
// lib/search-params.ts
import { createLoader, parseAsInteger, parseAsString } from 'nuqs/server'

export const searchParams = {
  q: parseAsString.withDefault(''),
  page: parseAsInteger.withDefault(1)
}

export const loadSearchParams = createLoader(searchParams)

// app/search/page.tsx
import { Suspense } from 'react'
import type { SearchParams } from 'nuqs/server'
import { loadSearchParams } from '@/lib/search-params'

type Props = {
  searchParams: Promise<SearchParams>
}

export default function SearchPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<p>Loading results...</p>}>
      <SearchResults searchParams={searchParams} />
    </Suspense>
  )
}

async function SearchResults({ searchParams }: Props) {
  const { q, page } = await loadSearchParams(searchParams)

  return <Results query={q} page={page} />
}
```

**Nested access without props:**

```tsx
// lib/search-params.ts
import { createSearchParamsCache } from 'nuqs/server'

export const searchParamsCache = createSearchParamsCache(searchParams)

// components/results-header.tsx: a Server Component below the one that called searchParamsCache.parse()
export function ResultsHeader() {
  return <h1>Results for {searchParamsCache.get('q')}</h1>
}
```

The cache lives for one render. It is empty in layouts and inside `'use cache'` functions: pass the values to those as arguments. See [server-parse-before-get](server-parse-before-get.md).

Reference: [nuqs Server-Side](https://nuqs.dev/docs/server-side)
