---
title: Use pick() for Input and Output Views
impact: MEDIUM-HIGH
impactDescription: an allow-list keeps a new sensitive field out of requests and responses
tags: object, pick, omit, variants, mass-assignment
---

## Use pick() for Input and Output Views

Derive the views of an object (create input, public response) from one base schema. At a boundary, prefer `.pick()`: it lists what is allowed. `.omit()` lists what is forbidden, so every field that you add to the base schema later is included until someone remembers to exclude it.

**Incorrect (a new account can make itself an admin):**

```typescript
import { z } from 'zod'

const userSchema = z.object({
  id: z.uuid(),
  email: z.email(),
  name: z.string(),
  passwordHash: z.string(),
  isAdmin: z.boolean(),
})

const createUserSchema = userSchema
  .omit({ id: true, passwordHash: true })
  .extend({ password: z.string().min(8) })

createUserSchema.parse({ email: 'ada@example.com', name: 'Ada', password: 'long enough', isAdmin: true })
// isAdmin: true is kept
```

**Correct (only the listed fields pass):**

```typescript
import { z } from 'zod'

const userSchema = z.object({
  id: z.uuid(),
  email: z.email(),
  name: z.string(),
  passwordHash: z.string(),
  isAdmin: z.boolean(),
})

const createUserSchema = userSchema
  .pick({ email: true, name: true })
  .extend({ password: z.string().min(8) })

const publicUserSchema = userSchema.pick({ id: true, name: true })

function toResponse(user: z.infer<typeof userSchema>) {
  return publicUserSchema.parse(user) // strips passwordHash, isAdmin and email
}
```

**Use `.omit()`** inside your own code, where a new field should be included: for example an insert type without the generated `id`.

- Both accept only existing keys. A misspelled key is a type error, and it throws at runtime.
- Both throw on a schema with a `refine`. Derive the variants first and add the refinement after.

Reference: [Zod API - pick](https://zod.dev/api#pick) · [OWASP Mass Assignment](https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet.html)
