---
title: Return False Instead of Throwing in Refine
impact: HIGH
impactDescription: an error thrown in a refinement or transform escapes safeParse()
tags: error, refine, superRefine, transform, exceptions
---

## Return False Instead of Throwing in Refine

Zod does not catch errors from your functions. When a `refine` or `transform` throws, `safeParse()` throws too, and all other issues are lost. Return `false` from `refine`, and report an issue from `superRefine` or `transform`.

**Incorrect (`safeParse` throws "Passwords do not match"):**

```typescript
import { z } from 'zod'

const passwordSchema = z.object({
  password: z.string().min(8),
  confirmPassword: z.string(),
}).refine((data) => {
  if (data.password !== data.confirmPassword) throw new Error('Passwords do not match')
  return true
})
```

**Correct (a normal issue on the right field):**

```typescript
import { z } from 'zod'

const passwordSchema = z.object({
  password: z.string().min(8),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  error: 'Passwords do not match',
  path: ['confirmPassword'],
})
```

**Code that can throw inside a transform:** catch the error, add an issue, and return `z.NEVER`.

```typescript
const jsonText = z.string().transform((text, ctx) => {
  try {
    return JSON.parse(text) as unknown
  } catch {
    ctx.addIssue({ code: 'custom', message: 'Not valid JSON' })
    return z.NEVER
  }
})
```

**For several rules on one string,** chain the checks. All of them report:

```typescript
const newPassword = z.string()
  .min(8, 'Use at least 8 characters')
  .regex(/[A-Z]/, 'Add an uppercase letter')
  .regex(/[0-9]/, 'Add a number')
```

An async refinement that calls a service can reject when the service is down. Decide in the handler what to do then; do not report it as invalid input.

Reference: [Zod API - Refinements](https://zod.dev/api#refinements) · [Zod API - Transforms](https://zod.dev/api#transforms)
