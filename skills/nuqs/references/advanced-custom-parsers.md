---
title: Create Custom Parsers for Complex Types
impact: LOW
impactDescription: one tested parse and serialize pair instead of string handling in components
tags: advanced, createParser, custom, serialize, parse
---

## Create Custom Parsers for Complex Types

When no built-in parser fits, write one with `createParser`. `parse` must return `null` for a string it does not accept: the URL can contain anything. Add `eq` when the value is an object ([advanced-eq-function](advanced-eq-function.md)).

**Incorrect (string handling in the component, and `?sort=:up` gives an empty column id):**

```tsx
'use client'
import { useQueryState } from 'nuqs'

export function SortByName() {
  const [sort, setSort] = useQueryState('sort')
  const [id, direction] = (sort ?? 'name:asc').split(':')

  return (
    <button onClick={() => setSort(`name:${direction === 'asc' ? 'desc' : 'asc'}`)}>
      Sorted by {id}
    </button>
  )
}
```

**Correct (the parser validates and formats):**

```tsx
// lib/search-params.ts
import { createParser } from 'nuqs/server'

const columns = ['name', 'price'] as const

interface Sort {
  id: (typeof columns)[number]
  desc: boolean
}

export const parseAsSort = createParser<Sort>({
  parse(query) {
    const [column, direction] = query.split(':')
    const id = columns.find(name => name === column)
    if (!id || (direction !== 'asc' && direction !== 'desc')) return null
    return { id, desc: direction === 'desc' }
  },
  serialize: ({ id, desc }) => `${id}:${desc ? 'desc' : 'asc'}`,
  eq: (a, b) => a.id === b.id && a.desc === b.desc
})

// components/sort-by-name.tsx
'use client'
import { useQueryState } from 'nuqs'

export function SortByName() {
  const [sort, setSort] = useQueryState('sort', parseAsSort.withDefault({ id: 'name', desc: false }))

  return (
    <button onClick={() => setSort(s => ({ id: 'name', desc: s.id === 'name' && !s.desc }))}>
      Sorted by {sort.id}
    </button>
  )
}
```

Test the pair with `isParserBijective(parseAsSort, 'price:desc', { id: 'price', desc: true })` from `nuqs/testing`. For a value stored in repeated keys, use `createMultiParser`.

Reference: [nuqs Custom Parsers](https://nuqs.dev/docs/parsers/making-your-own)
