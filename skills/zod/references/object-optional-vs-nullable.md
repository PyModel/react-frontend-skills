---
title: Distinguish optional() from nullable()
impact: MEDIUM-HIGH
impactDescription: JSON sends null, not undefined, so the wrong choice rejects valid data
tags: object, optional, nullable, nullish, undefined
---

## Distinguish optional() from nullable()

`.optional()` accepts a missing key or `undefined`. `.nullable()` accepts `null`, and the key must be there. They are not interchangeable: databases and most JSON APIs send `null` for "no value", and `JSON.stringify` drops keys that are `undefined`.

**Incorrect (the API sends `null`, the schema expects a missing key):**

```typescript
import { z } from 'zod'

const userSchema = z.object({
  name: z.string(),
  avatarUrl: z.string().optional(),
})

userSchema.safeParse({ name: 'Ada', avatarUrl: null })
// Invalid input: expected string, received null
```

**Correct (each field follows the data):**

```typescript
import { z } from 'zod'

const userSchema = z.object({
  name: z.string(),
  avatarUrl: z.string().nullable(), // always sent, null means "no avatar"
  nickname: z.string().optional(), // sent only when the user has one
})

userSchema.parse({ name: 'Ada', avatarUrl: null })
```

| Schema | missing key | `undefined` | `null` | Type |
|--------|-------------|-------------|--------|------|
| `.optional()` | yes | yes | no | `string \| undefined` |
| `.exactOptional()` | yes | no | no | `string`, optional key |
| `.nullable()` | no | no | yes | `string \| null` |
| `.nullish()` | yes | yes | yes | `string \| null \| undefined` |

**In a PATCH body the difference has a meaning:** a missing key means "do not change", and `null` means "clear it".

```typescript
const updateUserSchema = z.object({
  name: z.string().min(1).optional(),
  avatarUrl: z.string().nullish(), // missing: keep, null: remove
})
```

Use `.nullish()` for sources that mix both, and convert at the boundary so that the rest of the code sees one form: `z.string().nullish().transform((value) => value ?? null)`.

Reference: [Zod API - Optionals](https://zod.dev/api#optionals) · [Zod API - Nullables](https://zod.dev/api#nullables)
