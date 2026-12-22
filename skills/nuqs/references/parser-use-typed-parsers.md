---
title: Use Typed Parsers for Non-String Values
impact: HIGH
impactDescription: numbers, booleans and dates arrive as their own type, not as strings
tags: parser, type-safety, parseAsInteger, parseAsFloat, parseAsBoolean
---

## Use Typed Parsers for Non-String Values

URL query parameters are always strings. Without a typed parser, the state is a string, so `+` concatenates, comparisons use string order, and `'false'` is truthy.

**Incorrect (`+` joins strings, so page 1 becomes page 11):**

```tsx
'use client'
import { useQueryState } from 'nuqs'

export default function Pagination() {
  const [page, setPage] = useQueryState('page')
  // page is string | null, not number

  return (
    <button onClick={() => setPage((page ?? '0') + 1)}>
      Next Page
    </button>
  )
}
```

**Correct (typed parser):**

```tsx
'use client'
import { useQueryState, parseAsInteger } from 'nuqs'

export default function Pagination() {
  const [page, setPage] = useQueryState('page', parseAsInteger)
  // page is number | null

  return (
    <button onClick={() => setPage((p) => (p ?? 0) + 1)}>
      Next Page
    </button>
  )
}
```

**Available parsers:**
- `parseAsInteger`, `parseAsFloat`, `parseAsBoolean`
- `parseAsStringLiteral`, `parseAsNumberLiteral` - a fixed set of values ([parser-enum-validation](parser-enum-validation.md))
- `parseAsIsoDate`, `parseAsIsoDateTime`, `parseAsTimestamp` - `Date` ([parser-date-format](parser-date-format.md))
- `parseAsArrayOf`, `parseAsNativeArrayOf` - lists ([parser-array-format](parser-array-format.md))
- `parseAsJson(schema)` - validated objects ([parser-json-validation](parser-json-validation.md))

A parser checks the type, not the range: `?page=-5` gives `-5`. Clamp the value before you use it in a query.

Reference: [nuqs Parsers Documentation](https://nuqs.dev/docs/parsers/built-in)
