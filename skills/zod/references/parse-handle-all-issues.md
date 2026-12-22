---
title: Handle All Validation Issues Not Just First
impact: MEDIUM-HIGH
impactDescription: the user corrects every field in one attempt
tags: parse, errors, issues, user-experience
---

## Handle All Validation Issues Not Just First

Zod reports one issue for each failed check in every field. Return all of them, grouped by field. With only the first message, a user with four mistakes submits the form five times.

**Incorrect (hides all issues except the first):**

```typescript
import { z } from 'zod'

const signupSchema = z.object({
  email: z.email('Enter a valid email address'),
  password: z.string().min(8, 'Use at least 8 characters'),
})

function validateSignup(input: unknown) {
  const result = signupSchema.safeParse(input)
  if (!result.success) return { error: result.error.issues[0]?.message }
  return { data: result.data }
}
```

**Correct (every field has its messages):**

```typescript
import { z } from 'zod'

const signupSchema = z.object({
  email: z.email('Enter a valid email address'),
  password: z.string().min(8, 'Use at least 8 characters'),
})

function validateSignup(input: unknown) {
  const result = signupSchema.safeParse(input)
  if (!result.success) return { errors: z.flattenError(result.error) }
  return { data: result.data }
}

validateSignup({ email: 'ada', password: '123' })
// { errors: { formErrors: [], fieldErrors: { email: ['Enter a valid email address'], password: [...] } } }
```

Show `formErrors` too. They hold the issues without a field, such as an unknown key or a body that is not an object. For nested objects and arrays, use `z.treeifyError()` (see `error-use-flatten`).

**Issues that are still missing:** a `refine` on the object, such as "passwords match", does not run while a field is absent or has the wrong type. Its message appears after those are corrected (see `refine-add-path`).

Reference: [Zod - Formatting errors](https://zod.dev/error-formatting)
