---
title: Use Enums for Fixed String Values
impact: HIGH
impactDescription: rejects typos and unknown values, and gives a literal union type
tags: schema, enum, literal, union
---

## Use Enums for Fixed String Values

When a field has a fixed list of values (status, role, type), use `z.enum()`. `z.string()` accepts every typo, and its type gives no help in a `switch`.

**Incorrect (typos pass):**

```typescript
import { z } from 'zod'

const orderSchema = z.object({
  id: z.string(),
  status: z.string(),
})

orderSchema.parse({ id: '123', status: 'pendng' }) // passes
```

**Correct (only the listed values pass):**

```typescript
import { z } from 'zod'

const orderStatus = z.enum(['pending', 'processing', 'shipped', 'delivered'])

const orderSchema = z.object({
  id: z.string(),
  status: orderStatus,
})

type OrderStatus = z.infer<typeof orderStatus> // 'pending' | 'processing' | ...

orderSchema.safeParse({ id: '123', status: 'pendng' })
// Invalid option: expected one of "pending"|"processing"|"shipped"|"delivered"

orderStatus.options // the list of values, for example for a <select>
const openStatus = orderStatus.exclude(['delivered'])
```

**When the values already exist in code,** pass the `as const` array, the object or the TypeScript enum. `z.enum()` accepts all three:

```typescript
const ROLES = ['admin', 'user', 'guest'] as const
const roleSchema = z.enum(ROLES)

const PRIORITY = { Low: 'low', High: 'high' } as const
const prioritySchema = z.enum(PRIORITY) // 'low' | 'high'
```

Use `z.literal()` for one value, for example the tag of a union member (see `object-discriminated-unions`).

**When NOT to use this pattern:**
- The values are user-defined or come from a table: validate a string, then look it up
- Another system adds values without notice: add a fallback with `refine-catch`, so that one new value does not reject the whole response

Reference: [Zod API - Enums](https://zod.dev/api#enums)
