---
title: Use Enum Parsers for Constrained Values
impact: HIGH
impactDescription: a hand-edited URL cannot put an unknown value in state
tags: parser, parseAsStringEnum, parseAsStringLiteral, validation, security
---

## Use Enum Parsers for Constrained Values

When state has a fixed set of values (status, sort direction, view mode), use a literal parser. It rejects any other value in the URL and gives a union type. Use `parseAsNumberLiteral` for numbers.

**Incorrect (the cast hides that any string gets through):**

```tsx
'use client'
import { useQueryState } from 'nuqs'

type SortOrder = 'asc' | 'desc'

export default function SortableList() {
  const [sort, setSort] = useQueryState('sort')
  // sort is string | null - accepts ANY value
  // URL: ?sort=malicious sets sort to "malicious"

  const sortOrder = sort as SortOrder // Unsafe cast!

  return (
    <select
      value={sort ?? 'asc'}
      onChange={e => setSort(e.target.value)}
    >
      <option value="asc">Ascending</option>
      <option value="desc">Descending</option>
    </select>
  )
}
```

**Correct (validated enum):**

```tsx
'use client'
import { useQueryState, parseAsStringLiteral } from 'nuqs'

const sortOrders = ['asc', 'desc'] as const

export default function SortableList() {
  const [sort, setSort] = useQueryState(
    'sort',
    parseAsStringLiteral(sortOrders).withDefault('asc')
  )
  // sort is 'asc' | 'desc'
  // URL: ?sort=malicious → falls back to 'asc'

  return (
    <select aria-label="Sort order" value={sort} onChange={e => setSort(e.target.value as typeof sort)}>
      <option value="asc">Ascending</option>
      <option value="desc">Descending</option>
    </select>
  )
}
```

**Alternative (TypeScript enum):**

```tsx
import { parseAsStringEnum } from 'nuqs'

enum Status {
  Active = 'active',
  Inactive = 'inactive',
  Pending = 'pending'
}

const [status, setStatus] = useQueryState(
  'status',
  parseAsStringEnum<Status>(Object.values(Status)).withDefault(Status.Active)
)
```

Reference: [nuqs Enum Parsers](https://nuqs.dev/docs/parsers/built-in#literals)
