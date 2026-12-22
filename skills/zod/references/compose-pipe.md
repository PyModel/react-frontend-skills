---
title: Use pipe() to Validate After a Transform
impact: MEDIUM
impactDescription: gives the transformed value its own checks and error messages
tags: compose, pipe, transform, validation
---

## Use pipe() to Validate After a Transform

`.transform()` returns a `ZodPipe`, which has no `.min()` or `.int()`. Pass the new value to a second schema with `.pipe()`. The second schema runs only when the first one passed.

**Incorrect (each number check is written by hand, and `parseFloat` accepts `'12abc'`):**

```typescript
import { z } from 'zod'

const centsSchema = z
  .string()
  .transform((text) => parseFloat(text))
  .refine((amount) => !Number.isNaN(amount), 'Invalid amount')
  .refine((amount) => amount >= 0, 'The amount must be positive')
  .transform((amount) => Math.round(amount * 100))

centsSchema.parse('12abc') // 1200
```

**Correct (check the text, convert, check the number):**

```typescript
import { z } from 'zod'

const centsSchema = z
  .string()
  .trim()
  .regex(/^\d+(\.\d{1,2})?$/, 'Enter an amount such as 12.50')
  .transform((text) => Math.round(Number(text) * 100))
  .pipe(z.int().max(1_000_000, 'The maximum is 10,000.00'))

centsSchema.parse('19.99') // 1999
```

**A list in one string:**

```typescript
const emailListSchema = z
  .string()
  .transform((text) => text.split(',').map((part) => part.trim()))
  .pipe(z.array(z.email()).max(20))

emailListSchema.safeParse('ada@example.com, bad') // the issue has path [1]
```

You do not need `pipe()` after coercion: `z.coerce.number().min(1)` already checks the converted number. Do not throw inside a transform (see `error-avoid-throwing-in-refine`).

Reference: [Zod API - Pipes](https://zod.dev/api#pipes)
