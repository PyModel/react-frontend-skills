---
title: Add Path to Refinement Errors
impact: MEDIUM
impactDescription: the message of a cross-field rule appears next to a field instead of at form level
tags: refine, path, when, errors, forms
---

## Add Path to Refinement Errors

An issue from a `refine` on an object has the path of that object, so `z.flattenError()` puts it in `formErrors`. Set `path` to the field that the user must change.

**Incorrect (the message has no field):**

```typescript
import { z } from 'zod'

const signupSchema = z.object({
  password: z.string().min(8),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, 'Passwords do not match')
// { formErrors: ['Passwords do not match'], fieldErrors: {} }
```

**Correct (the message belongs to `confirmPassword`):**

```typescript
import { z } from 'zod'

const signupSchema = z.object({
  password: z.string().min(8),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  error: 'Passwords do not match',
  path: ['confirmPassword'],
})
// { formErrors: [], fieldErrors: { confirmPassword: ['Passwords do not match'] } }
```

The path starts at the object that has the `refine`. For a nested field, list each step: `path: ['shippingAddress', 'city']`.

**When the message appears too late:** a refinement on an object is skipped while any field is missing or has the wrong type, also a field that the rule does not use. Use `when` to run it as soon as its own fields are valid:

```typescript
const fields = z.object({
  age: z.number(),
  password: z.string().min(8),
  confirmPassword: z.string(),
})
const passwordFields = fields.pick({ password: true, confirmPassword: true })

const profileSchema = fields.refine((data) => data.password === data.confirmPassword, {
  error: 'Passwords do not match',
  path: ['confirmPassword'],
  when: ({ value }) => passwordFields.safeParse(value).success,
})
```

Leave the path out when the rule is about the whole object, for example "enter a phone number or an email address".

Reference: [Zod API - refine](https://zod.dev/api#refine)
