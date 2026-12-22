---
title: Use Coercion for Form and Query Data
impact: HIGH
impactDescription: form fields and query parameters are strings, and "false" and "" coerce to surprising values
tags: schema, coerce, stringbool, forms, query-params
---

## Use Coercion for Form and Query Data

Form fields and query parameters arrive as strings, so `z.number()` and `z.boolean()` reject them. Use `z.coerce.number()` for numbers and `z.stringbool()` for booleans. Do not use `z.coerce.boolean()`: it calls `Boolean(value)`, and `Boolean('false')` is `true`.

**Incorrect (`?showDeleted=false` shows the deleted rows, an empty price is free):**

```typescript
import { z } from 'zod'

const searchSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  showDeleted: z.coerce.boolean().default(false),
})
searchSchema.parse({ page: '2', showDeleted: 'false' }) // { page: 2, showDeleted: true }

const priceSchema = z.coerce.number().min(0)
priceSchema.parse('') // 0
```

**Correct (strict booleans, empty input is an error):**

```typescript
import { z } from 'zod'

const searchSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  showDeleted: z.stringbool().default(false),
})
searchSchema.parse({ page: '2', showDeleted: 'false' }) // { page: 2, showDeleted: false }

const priceSchema = z.string().trim().min(1, 'Price is required').pipe(z.coerce.number<string>().min(0))
priceSchema.safeParse('').success // false
```

`z.stringbool()` accepts `true`/`false`, `1`/`0`, `yes`/`no`, `on`/`off`, `y`/`n` and `enabled`/`disabled` in any case, and rejects other strings. A checked HTML checkbox sends `on` and an unchecked one sends nothing, so `z.stringbool().default(false)` handles both.

**What coercion does with empty input:**

| Schema | `''` | `null` | `undefined` |
|--------|------|--------|-------------|
| `z.coerce.number()` | `0` | `0` | error |
| `z.coerce.string()` | `''` | `'null'` | `'undefined'` |
| `z.coerce.date()` | error | 1970-01-01 | error |

Do not coerce JSON bodies. They already have types, and coercion hides a client that sends the wrong one.

Reference: [Zod API - Coercion](https://zod.dev/api#coercion) · [Zod API - Stringbools](https://zod.dev/api#stringbool)
