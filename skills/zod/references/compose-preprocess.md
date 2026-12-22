---
title: Use preprocess() Only When No Schema Reads the Raw Input
impact: LOW-MEDIUM
impactDescription: keeps input types and avoids hand-written conversions that accept bad values
tags: compose, preprocess, normalize, coerce, stringbool
---

## Use preprocess() Only When No Schema Reads the Raw Input

`z.preprocess(fn, schema)` runs `fn` on the raw input before any check. The input type becomes `unknown`, and `fn` receives every value, also `undefined`, `null` and objects. Most conversions have a schema that does this correctly: use that first.

**Incorrect (a missing name passes as the text "undefined"):**

```typescript
import { z } from 'zod'

const nameSchema = z.preprocess((value) => String(value).trim(), z.string().min(1))
nameSchema.parse(undefined) // 'undefined'

const activeSchema = z.preprocess((value) => value === 'true' || value === '1', z.boolean())
activeSchema.parse('banana') // false
```

**Correct (a string is required, other text is rejected):**

```typescript
import { z } from 'zod'

const nameSchema = z.string().trim().min(1)
nameSchema.safeParse(undefined).success // false

const activeSchema = z.stringbool()
activeSchema.safeParse('banana').success // false
```

| Input | Use |
|-------|-----|
| Text with spaces or mixed case | `z.string().trim().toLowerCase()` |
| Numbers and dates as text | `z.coerce.number()`, `z.coerce.date()` |
| `"true"`, `"on"`, `"0"` | `z.stringbool()` |
| JSON in a string | the `jsonText` transform of `error-avoid-throwing-in-refine`, then `.pipe(schema)` |
| A list such as `a,b,c` | `z.string().transform((s) => s.split(',')).pipe(z.array(...))` |

**A good use:** different raw values mean the same thing. An empty number field sends `''`, which means "not filled in", and coercion would make it `0`.

```typescript
const optionalAge = z.preprocess(
  (value: string | undefined) => (value === '' ? undefined : value),
  z.coerce.number<string | undefined>().int().min(0).optional(),
)
optionalAge.parse('') // undefined
optionalAge.parse('42') // 42
```

Return the value unchanged when you do not recognize it, and let the schema report the error. Annotate the parameter, as above, to keep a useful `z.input` type for forms.

Reference: [Zod API - preprocess](https://zod.dev/api#preprocess)
