---
title: Use z.infer Instead of Manual Types
impact: HIGH
impactDescription: one definition for the check and the type, so they cannot drift apart
tags: type, infer, typescript, dry
---

## Use z.infer Instead of Manual Types

A separate interface and a schema describe the same data twice. When one changes, the compiler does not report the other. Derive the type with `z.infer`.

**Incorrect (the schema got `role`, the interface did not):**

```typescript
import { z } from 'zod'

interface User {
  id: string
  name: string
}

const userSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1),
  role: z.enum(['admin', 'user']),
})

function toUser(input: unknown): User {
  return userSchema.parse(input) // compiles, and hides `role` from every caller
}
```

**Correct (the type follows the schema):**

```typescript
import { z } from 'zod'

const userSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1),
  role: z.enum(['admin', 'user']),
})

type User = z.infer<typeof userSchema> // { id: string; name: string; role: 'admin' | 'user' }

function toUser(input: unknown): User {
  return userSchema.parse(input)
}
```

`z.infer` is the output type. For the type before transforms and defaults, use `z.input` (see `type-input-vs-output`).

**When the type comes from elsewhere** (generated API types, a database client), keep it and let the compiler compare the schema with it:

```typescript
interface ApiUser {
  id: string
  name: string
}

const apiUserSchema = z.object({
  id: z.string(),
  name: z.string(),
}) satisfies z.ZodType<ApiUser>
```

Reference: [Zod - Inferring types](https://zod.dev/basics#inferring-types)
