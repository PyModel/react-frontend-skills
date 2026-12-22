---
title: Use createSerializer for Link URLs
impact: MEDIUM
impactDescription: links keep the other parameters and use the keys and formats of the hooks
tags: perf, createSerializer, links, navigation, server-components
---

## Use createSerializer for Link URLs

Build links to URL state with `createSerializer` and the shared parsers. It works in Server Components, and it writes the same keys, encoding and defaults as the hooks.

**Incorrect (the hand-written query drops the search text and the other filters):**

```tsx
import Link from 'next/link'

export function PaginationLinks({ totalPages }: { totalPages: number }) {
  return (
    <nav>
      {Array.from({ length: totalPages }, (_, i) => (
        <Link key={i} href={`/search?page=${i + 1}`}>
          {i + 1}
        </Link>
      ))}
    </nav>
  )
}
```

**Correct (the serializer adds the page to the current values):**

```tsx
// lib/search-params.ts
import { createSerializer, parseAsInteger, parseAsString, type inferParserType } from 'nuqs/server'

export const searchParams = {
  q: parseAsString.withDefault(''),
  page: parseAsInteger.withDefault(1)
}

export type SearchState = inferParserType<typeof searchParams>
export const serialize = createSerializer(searchParams)

// components/pagination-links.tsx (can be a Server Component)
import Link from 'next/link'

export function PaginationLinks({ current, totalPages }: { current: SearchState; totalPages: number }) {
  return (
    <nav>
      {Array.from({ length: totalPages }, (_, i) => (
        <Link key={i} href={serialize('/search', { ...current, page: i + 1 })}>
          {i + 1}
        </Link>
      ))}
    </nav>
  )
}
// /search?q=react&page=2
```

The result includes the `?`, so do not add one. Always pass the path: without it, a link to the default values is an empty string, and an empty `href` keeps the current query.

Reference: [nuqs createSerializer](https://nuqs.dev/docs/utilities#serializer-helper)
