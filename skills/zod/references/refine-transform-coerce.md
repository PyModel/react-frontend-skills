---
title: Distinguish transform() from refine() and coerce()
impact: MEDIUM
impactDescription: a check, a conversion before it and a conversion after it need different methods
tags: refine, transform, overwrite, coerce, conversion
---

## Distinguish transform() from refine() and coerce()

| Need | Method | Example |
|------|--------|---------|
| Check a value, keep it | `.refine()` or a built-in check | `z.number().positive()` |
| Convert the input type before the checks | `z.coerce.*`, `z.stringbool()` | `z.coerce.number().min(1)` |
| Convert the checked value to another type | `.transform()` | `z.string().transform((s) => s.length)` |
| Clean a value, same type | `.trim()`, `.toLowerCase()`, `.overwrite()` | `z.string().trim().min(1)` |
| Convert in both directions | `z.codec()` | see `refine-use-codec` |

**Incorrect (a transform that checks, and a refine that converts):**

```typescript
import { z } from 'zod'

const quantity = z.number().transform((value) => {
  if (value <= 0) throw new Error('Must be positive') // escapes safeParse()
  return value
})

const tags = z.array(z.string()).refine((list) => {
  list.sort() // changes the caller's array and returns nothing useful
  return true
})
```

**Correct (checks check, transforms convert):**

```typescript
import { z } from 'zod'

const quantity = z.number().positive('Must be positive')

const tags = z.array(z.string()).overwrite((list) => list.toSorted()).max(10)
```

**The methods run in the order that you write them:**

```typescript
const priceLabel = z.coerce
  .number() // '1999' becomes 1999
  .int()
  .min(0, 'The price cannot be negative') // checks the number
  .transform((cents) => `$${(cents / 100).toFixed(2)}`) // runs only for valid input

priceLabel.parse('1999') // '$19.99'
```

`.transform()` returns a `ZodPipe`, so `.min()` and the other checks are no longer available after it. Check first, use `.overwrite()` for a change that keeps the type, or continue with `.pipe()` (see `compose-pipe`).

Reference: [Zod API - Transforms](https://zod.dev/api#transforms) · [Zod API - Coercion](https://zod.dev/api#coercion)
