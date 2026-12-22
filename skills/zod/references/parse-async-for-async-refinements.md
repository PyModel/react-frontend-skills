---
title: Use parseAsync for Async Refinements
impact: HIGH
impactDescription: parse() and safeParse() throw on a schema with an async refinement or transform
tags: parse, async, parseAsync, refinement
---

## Use parseAsync for Async Refinements

A schema with an async `refine`, `superRefine` or `transform` needs `parseAsync()` or `safeParseAsync()`. The sync methods throw `$ZodAsyncError`, and that includes `safeParse()`.

**Incorrect (`safeParse` throws "Encountered Promise during synchronous parse"):**

```typescript
import { z } from 'zod'

const registerSchema = z.object({
  email: z.email().refine(async (email) => !(await db.users.findByEmail(email)), 'Email already registered'),
  password: z.string().min(8),
})

export async function register(input: unknown) {
  return registerSchema.safeParse(input)
}
```

**Correct (async parse, and the lookup runs only for a valid email):**

```typescript
import { z } from 'zod'

const availableEmail = z.string().refine(
  async (email) => !(await db.users.findByEmail(email)),
  'Email already registered',
)

const registerSchema = z.object({
  email: z.email().pipe(availableEmail),
  password: z.string().min(8),
})

export async function register(input: unknown) {
  return registerSchema.safeParseAsync(input)
}
```

A refinement also runs when an earlier format or length check failed, so `z.email().refine(lookup)` queries the database for `'abc'`. `pipe()` stops at the first schema that fails.

**Usually simpler:** validate the shape with a sync schema, then do the lookup in the handler.

- Lookups in a schema run on every parse, also in a form that validates on each change.
- The answer can be out of date when you write. Keep the unique constraint in the database, and handle its error.

Reference: [Zod - Parsing data](https://zod.dev/basics#parsing-data) · [Zod API - Refinements](https://zod.dev/api#refinements)
