---
title: Use Primitive Schemas Correctly
impact: HIGH
impactDescription: the wrong primitive accepts corrupt data or rejects valid data
tags: schema, primitives, types, basics
---

## Use Primitive Schemas Correctly

Choose the schema that describes the value as it arrives. `z.any()` checks nothing, and `z.string()` for a number moves the problem into your business logic.

**Incorrect (corrupt data passes):**

```typescript
import { z } from 'zod'

const userSchema = z.object({
  id: z.any(), // no validation
  age: z.string(), // the API sends a number
  active: z.any(), // should be boolean
})

userSchema.parse({ id: null, age: 'twenty', active: 'yes' }) // passes
```

**Correct (specific primitives):**

```typescript
import { z } from 'zod'

const userSchema = z.object({
  id: z.uuid(),
  age: z.int().positive(),
  active: z.boolean(),
})

userSchema.parse({ id: null, age: 'twenty', active: 'yes' })
// Throws a ZodError with one issue per field
```

**Details that surprise:**
- `z.number()` rejects `NaN` and `Infinity`. `z.int()` also rejects values outside the safe integer range.
- `z.uuid()` checks the RFC version and variant bits. Use `z.guid()` for any UUID-shaped string.
- `z.date()` accepts only a `Date` object. JSON has no dates: use `z.iso.datetime()` to keep the string, or `z.coerce.date()` to convert it.
- Every key is required, also with `z.unknown()`. Add `.optional()` for a key that can be missing.

For strings from forms and query parameters, see `schema-coercion-for-form-data`.

Reference: [Zod Primitives](https://zod.dev/api#primitives)
