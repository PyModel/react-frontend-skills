---
title: Use withOptions for Parser-Level Configuration
impact: MEDIUM
impactDescription: every hook on a key uses the same options
tags: state, withOptions, defaultOptions, configuration, parsers
---

## Use withOptions for Parser-Level Configuration

Options such as `shallow` and `history` belong to the parameter, not to the component. Set them on the shared parser with `withOptions`.

**Incorrect (the second component forgets `shallow: false`, so its updates do not reach the server):**

```tsx
'use client'
import { useQueryState } from 'nuqs'
import { searchParams } from '@/lib/search-params'

export function CategoryFilter() {
  const [category, setCategory] = useQueryState('category', { ...searchParams.category, shallow: false })
  return <button onClick={() => setCategory('books')}>{category}</button>
}

export function ClearCategory() {
  const [, setCategory] = useQueryState('category', searchParams.category)
  return <button onClick={() => setCategory(null)}>Clear</button>
}
```

**Correct (the parser carries its options):**

```tsx
// lib/search-params.ts
import { parseAsInteger, parseAsString } from 'nuqs/server'

export const searchParams = {
  category: parseAsString.withDefault('').withOptions({ shallow: false }),
  page: parseAsInteger.withDefault(1).withOptions({ shallow: false, history: 'push' })
}

// components/clear-category.tsx
'use client'
import { useQueryState } from 'nuqs'
import { searchParams } from '@/lib/search-params'

export function ClearCategory() {
  const [, setCategory] = useQueryState('category', searchParams.category)
  return <button onClick={() => setCategory(null)}>Clear</button>
}
```

The options of a setter call win over the parser, the parser over the `useQueryStates` options, and those over `<NuqsAdapter defaultOptions={{ shallow: false }}>`, which sets a default for the whole app.

Reference: [nuqs Options](https://nuqs.dev/docs/options)
