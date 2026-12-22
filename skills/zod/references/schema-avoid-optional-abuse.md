---
title: Avoid Overusing Optional Fields
impact: HIGH
impactDescription: a schema with only optional fields accepts almost anything and moves the checks into every consumer
tags: schema, optional, nullable, required
---

## Avoid Overusing Optional Fields

Mark a field optional only when the value can really be missing. If every field is optional, `{}` is valid, and each function that uses the data must check again.

**Incorrect (an empty object is a valid user):**

```typescript
import { z } from 'zod'

const userSchema = z.object({
  id: z.string().optional(),
  name: z.string().optional(),
  email: z.string().optional(),
  role: z.string().optional(),
})

userSchema.parse({}) // passes

function greetUser(user: z.infer<typeof userSchema>) {
  return user.name ? `Hello, ${user.name}` : 'Hello, stranger'
}
```

**Correct (required by default, optional on purpose):**

```typescript
import { z } from 'zod'

const userSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1),
  email: z.email(),
  role: z.enum(['admin', 'user', 'guest']),
  nickname: z.string().optional(), // the user may not have one
})

userSchema.safeParse({}).success // false

function greetUser(user: z.infer<typeof userSchema>) {
  return `Hello, ${user.nickname ?? user.name}`
}
```

**Derive the variants instead of loosening the base schema:**

```typescript
// pick() lists what a client may send, so nobody can set their own role
const createUserSchema = userSchema.pick({ name: true, email: true, nickname: true })
const updateUserSchema = createUserSchema.partial()
```

See `object-pick-omit` for client input, `object-partial-for-updates` for PATCH bodies and `object-optional-vs-nullable` for `null`.

Reference: [Zod API - Optionals](https://zod.dev/api#optionals)
