---
title: Import from nuqs/server in Server and Shared Files
impact: CRITICAL
impactDescription: prevents build failures from parsers behind the client boundary
tags: setup, nuqs/server, imports, createLoader, server-components
---

## Import from nuqs/server in Server and Shared Files

The `nuqs` entry point starts with `'use client'`. A Server Component that imports a parser from it gets a client reference, not a parser. `nuqs/server` exports the same parsers without the directive, and they also work in client files.

**Incorrect (`next build` fails when a Server Component uses these parsers):**

```tsx
// lib/search-params.ts
import { createLoader, parseAsInteger, parseAsString } from 'nuqs'

export const searchParams = {
  q: parseAsString.withDefault(''),
  page: parseAsInteger.withDefault(1)
}

export const loadSearchParams = createLoader(searchParams)
```

**Correct (server and client files can import this module):**

```tsx
// lib/search-params.ts
import { createLoader, parseAsInteger, parseAsString } from 'nuqs/server'

export const searchParams = {
  q: parseAsString.withDefault(''),
  page: parseAsInteger.withDefault(1)
}

export const loadSearchParams = createLoader(searchParams)
```

| Import | Source |
|--------|--------|
| `useQueryState`, `useQueryStates` | `nuqs`, in client files only |
| Parsers, `createParser`, `createLoader`, `createSerializer`, `throttle`, `debounce` | `nuqs/server` in shared and server files |
| `createSearchParamsCache` | `nuqs/server` only |

Reference: [Using parsers server-side](https://nuqs.dev/docs/parsers/built-in#using-parsers-server-side)
