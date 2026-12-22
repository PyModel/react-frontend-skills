---
title: Limit and Split Large Array Validation
impact: LOW-MEDIUM
impactDescription: a size limit stops oversized input before the items are parsed, and batches keep the page responsive
tags: perf, arrays, batch, limits, import
---

## Limit and Split Large Array Validation

Zod parses simple items quickly, so an array of a few thousand rows needs no special code. Two cases do: input from outside without a size limit, and imports so large that one parse blocks the browser.

**Incorrect (a client can send any number of items, and each bad one creates an issue):**

```typescript
import { z } from 'zod'

const rowSchema = z.object({ id: z.string(), value: z.number() })

const importSchema = z.array(rowSchema)
```

**Correct (the length is checked before the items):**

```typescript
import { z } from 'zod'

const rowSchema = z.object({ id: z.string(), value: z.number() })

const importSchema = z.array(rowSchema).min(1).max(5000, 'Import at most 5000 rows at a time')
```

**To keep the good rows and list the bad ones,** parse each row. Pause between batches so that the browser can handle input:

```typescript
async function parseRows(rows: readonly unknown[], batchSize = 1000) {
  const valid: z.infer<typeof rowSchema>[] = []
  const invalid: { row: number; issues: z.core.$ZodIssue[] }[] = []

  for (const [index, row] of rows.entries()) {
    if (index > 0 && index % batchSize === 0) {
      await new Promise((resolve) => setTimeout(resolve, 0))
    }
    const result = rowSchema.safeParse(row)
    if (result.success) valid.push(result.data)
    else invalid.push({ row: index, issues: result.error.issues })
  }

  return { valid, invalid }
}
```

If one bad row rejects the import, return at the first failure instead of collecting all of them.

Do not validate a random sample. The rows that you skip are then unchecked data with a checked type. If parsing is too slow in a profile, compile the row schema (see `perf-compile-schemas`).

Reference: [Zod API - Arrays](https://zod.dev/api#arrays)
