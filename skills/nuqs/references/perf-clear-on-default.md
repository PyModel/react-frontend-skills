---
title: Use clearOnDefault for Clean URLs
impact: LOW-MEDIUM
impactDescription: one short URL for the default view
tags: perf, clearOnDefault, url-cleanup, defaults, seo
---

## Use clearOnDefault for Clean URLs

When state is set to its default value, nuqs removes the key from the URL. Keep this behaviour. Set `clearOnDefault: false` only when a shared link must keep its meaning after you change the default in the code.

**Incorrect (`/products` and `/products?page=1` are two URLs for one view):**

```tsx
'use client'
import { useQueryState, parseAsInteger } from 'nuqs'

export default function Pagination() {
  const [page, setPage] = useQueryState(
    'page',
    parseAsInteger.withDefault(1).withOptions({ clearOnDefault: false })
  )

  return <button onClick={() => setPage(1)}>First (now {page})</button>
}
```

**Correct (page 1 is always `/products`):**

```tsx
'use client'
import { useQueryState, parseAsInteger } from 'nuqs'

export default function Pagination() {
  const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1))

  return <button onClick={() => setPage(1)}>First (now {page})</button>
}
```

**When `clearOnDefault: false` is right:**

```tsx
import { parseAsStringLiteral } from 'nuqs/server'

// The default sort may change later. Links that users share now must keep "newest".
export const sort = parseAsStringLiteral(['newest', 'popular'])
  .withDefault('newest')
  .withOptions({ clearOnDefault: false })
```

nuqs never writes a default to the URL by itself, also with `false`: the key appears when the state is set. For state that does not change the content of the page, also set a canonical URL without the query string.

Reference: [nuqs clearOnDefault](https://nuqs.dev/docs/options#clear-on-default)
