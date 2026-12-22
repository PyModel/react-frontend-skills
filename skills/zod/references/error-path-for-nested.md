---
title: Use issue.path for Nested Error Location
impact: MEDIUM-HIGH
impactDescription: the message points to the exact field, also in lists
tags: error, path, nested, arrays, logging
---

## Use issue.path for Nested Error Location

`issue.path` holds the keys and indexes that lead to the bad value, for example `['items', 0, 'quantity']`. Keep it when you log or return issues. "Quantity must be positive" does not help when the order has twenty items.

**Incorrect (messages without a location):**

```typescript
import { z } from 'zod'

function describeIssues(error: z.ZodError): string[] {
  return error.issues.map((issue) => issue.message) // ['Quantity must be positive']
}
```

**Correct (each message has its path):**

```typescript
import { z } from 'zod'

function describeIssues(error: z.ZodError): string[] {
  return error.issues.map((issue) => `${z.core.toDotPath(issue.path)}: ${issue.message}`)
  // ['items[0].quantity: Quantity must be positive']
}
```

**To select fields or rows by path:**

```typescript
function invalidRows(error: z.ZodError): Set<number> {
  const rows = new Set<number>()
  for (const { path: [field, index] } of error.issues) {
    if (field === 'items' && typeof index === 'number') rows.add(index)
  }
  return rows
}
```

Form libraries often use `items.0.quantity` as the field name: `issue.path.join('.')` gives that form. For rendering a nested form, `z.treeifyError()` is easier (see `error-use-flatten`). Issues from a `refine` on an object have the path of the object, unless you set `path` (see `refine-add-path`).

Reference: [Zod - Formatting errors](https://zod.dev/error-formatting)
