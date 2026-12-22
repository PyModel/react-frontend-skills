---
title: Await searchParams in Next.js App Router Pages
impact: HIGH
impactDescription: prevents undefined values from an unresolved Promise
tags: server, nextjs, async, searchParams, promise
---

## Await searchParams in Next.js App Router Pages

A page's `searchParams` prop is a Promise. Type it as `Promise<SearchParams>`, pass it to the loader or to `parse()`, and await the result.

**Incorrect (the wrong prop type hides the Promise, so `q` is `undefined`):**

```tsx
// app/search/page.tsx
import type { SearchParams } from 'nuqs/server'
import { loadSearchParams } from '@/lib/search-params'

export default function SearchPage({ searchParams }: { searchParams: SearchParams }) {
  const { q, page } = loadSearchParams(searchParams)

  return <Results query={q} page={page} />
}
```

**Correct (await the parsed values in a component below `<Suspense>`):**

```tsx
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

With `cacheComponents: true`, an `await` at the top of the page fails `next build`.

Reference: [Next.js - page searchParams](https://nextjs.org/docs/app/api-reference/file-conventions/page#searchparams-optional)
