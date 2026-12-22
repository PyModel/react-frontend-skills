---
title: Choose Between refine() and superRefine()
impact: MEDIUM
impactDescription: one refine gives one message; superRefine reports several issues at computed paths
tags: refine, superRefine, check, validation, custom
---

## Choose Between refine() and superRefine()

`.refine()` answers one question and gives one issue. Use it for each independent rule, and chain several: all of them report. Use `.superRefine()` when one function must add several issues, or when the path depends on the data.

**Incorrect (three rules in one refine, the user cannot see which one failed):**

```typescript
import { z } from 'zod'

const passwordSchema = z.string().refine(
  (password) => password.length >= 8 && /[A-Z]/.test(password) && /[0-9]/.test(password),
  'Password does not meet the requirements',
)
```

**Correct (one check per rule):**

```typescript
import { z } from 'zod'

const passwordSchema = z
  .string()
  .min(8, 'Use at least 8 characters')
  .regex(/[A-Z]/, 'Add an uppercase letter')
  .refine((password) => !password.toLowerCase().includes('password'), 'Do not use the word "password"')

passwordSchema.safeParse('weak')
// Use at least 8 characters · Add an uppercase letter
```

**Correct (`superRefine` for paths that depend on the data):**

```typescript
const orderSchema = z.object({
  items: z.array(z.object({ productId: z.string(), quantity: z.int().positive() })),
}).superRefine((order, ctx) => {
  const seen = new Set<string>()
  order.items.forEach((item, index) => {
    if (seen.has(item.productId)) {
      ctx.addIssue({
        code: 'custom',
        path: ['items', index, 'productId'],
        message: 'This product is already in the list',
      })
    }
    seen.add(item.productId)
  })
})
```

**`.check()`** is the low-level form for library code. An issue that you push to `ctx.issues` there stops every later `.refine()` unless it has `continue: true`. Built-in checks such as `.min()` still run.

To stop after a failed check, for example before an expensive one, set `abort: true`: `.min(8, { abort: true })`.

Reference: [Zod API - refine](https://zod.dev/api#refine) · [Zod API - superRefine](https://zod.dev/api#superrefine)
