---
title: Implement eq Function for Object Parsers
impact: LOW
impactDescription: an object equal to the default leaves the URL
tags: advanced, eq, equality, objects, clearOnDefault
---

## Implement eq Function for Object Parsers

nuqs compares a new value with the default to decide if the key can leave the URL. A custom parser compares with `===`, so two objects with the same content are different. Give a parser for objects an `eq` function.

**Incorrect (`setRange({ min: 0, max: 100 })` leaves `?price=0-100` in the URL):**

```tsx
import { createParser } from 'nuqs/server'

interface PriceRange {
  min: number
  max: number
}

export const parseAsPriceRange = createParser<PriceRange>({
  parse(query) {
    const match = /^(\d+)-(\d+)$/.exec(query)
    return match ? { min: Number(match[1]), max: Number(match[2]) } : null
  },
  serialize: ({ min, max }) => `${min}-${max}`
}).withDefault({ min: 0, max: 100 })
```

**Correct (the default range has a clean URL):**

```tsx
import { createParser } from 'nuqs/server'

interface PriceRange {
  min: number
  max: number
}

export const parseAsPriceRange = createParser<PriceRange>({
  parse(query) {
    const match = /^(\d+)-(\d+)$/.exec(query)
    return match ? { min: Number(match[1]), max: Number(match[2]) } : null
  },
  serialize: ({ min, max }) => `${min}-${max}`,
  eq: (a, b) => a.min === b.min && a.max === b.max
}).withDefault({ min: 0, max: 100 })
```

The built-in date, array and JSON parsers have their own `eq`.

Reference: [nuqs Custom Parsers](https://nuqs.dev/docs/parsers/making-your-own#equality-function)
