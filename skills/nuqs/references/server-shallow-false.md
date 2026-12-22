---
title: Use shallow:false to Trigger Server Re-renders
impact: HIGH
impactDescription: Server Components receive the new searchParams
tags: server, shallow, server-components, data-fetching, rsc
---

## Use shallow:false to Trigger Server Re-renders

By default, nuqs updates the URL on the client only (`shallow: true`). Set `shallow: false` on each parameter that a Server Component, `getServerSideProps` or a route loader reads.

**Incorrect (the URL changes, the server-rendered list does not):**

```tsx
'use client'
import { useQueryState, parseAsInteger } from 'nuqs'

export function Pagination() {
  const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1))

  return <button onClick={() => setPage(p => p + 1)}>Next (page {page})</button>
}
```

**Correct (Next.js renders the page again with the new `searchParams`):**

```tsx
'use client'
import { useQueryState, parseAsInteger } from 'nuqs'

export function Pagination() {
  const [page, setPage] = useQueryState(
    'page',
    parseAsInteger.withDefault(1).withOptions({ shallow: false, history: 'push' })
  )

  return <button onClick={() => setPage(p => p + 1)}>Next (page {page})</button>
}
```

Keep the default for state that only the client uses: `shallow: false` costs a server request per URL update. For a pending state, see [server-use-transition](server-use-transition.md). For text inputs, see [perf-debounce-search](perf-debounce-search.md).

Reference: [nuqs Shallow Option](https://nuqs.dev/docs/options#shallow)
