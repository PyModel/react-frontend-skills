---
title: Validate JSON Parser Input
impact: HIGH
impactDescription: a wrong shape in the URL becomes null or the default, not a render crash
tags: parser, parseAsJson, validation, zod, standard-schema
---

## Validate JSON Parser Input

Anyone can edit the URL, so its JSON can have any shape. `parseAsJson` requires a validator: a Standard Schema (Zod, Valibot, ArkType) or a function that returns the value or `null`. Give it a schema, not a type cast.

**Incorrect (the cast accepts any shape, so `?filters={}` crashes the render):**

```tsx
'use client'
import { useQueryState, parseAsJson } from 'nuqs'

interface Filters {
  minPrice: number
  categories: string[]
}

export default function FilterPanel() {
  const [filters] = useQueryState('filters', parseAsJson((value) => value as Filters))

  return <div>{filters?.categories.join(', ')}</div>
}
```

**Correct (the schema validates the value and gives its type):**

```tsx
'use client'
import { useQueryState, parseAsJson } from 'nuqs'
import { z } from 'zod'

const filtersSchema = z.object({
  minPrice: z.number(),
  categories: z.array(z.string())
})

export default function FilterPanel() {
  const [filters] = useQueryState(
    'filters',
    parseAsJson(filtersSchema).withDefault({ minPrice: 0, categories: [] })
  )

  return <div>{filters.categories.join(', ')}</div>
}
```

Malformed JSON and values that the schema rejects return the default, or `null` without one. Only synchronous validation works.

For a few flat fields, prefer one key per field with `useQueryStates`. That URL is shorter and easy to read.

Reference: [nuqs JSON Parser](https://nuqs.dev/docs/parsers/built-in#json)
