---
title: Use extend() for Adding Fields
impact: MEDIUM
impactDescription: the derived schema follows the base schema and stays an object schema
tags: object, extend, safeExtend, composition, spread
---

## Use extend() for Adding Fields

Add fields to an object schema with `.extend()`. The result is again an object schema with `.pick()`, `.omit()` and `.partial()`, and it keeps the unknown-key policy of the base. `.merge()` is deprecated.

**Incorrect (copied fields drift apart):**

```typescript
import { z } from 'zod'

const userSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1),
})

const adminSchema = z.object({
  id: z.uuid(),
  name: z.string(), // the base schema requires min(1)
  permissions: z.array(z.string()),
})
```

**Correct (extended from the base):**

```typescript
import { z } from 'zod'

const userSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1),
})

const adminSchema = userSchema.extend({
  permissions: z.array(z.string()),
})
```

**To combine several shapes,** spread them. It is the cheapest form for the type checker when schemas are large. The spread takes only the fields: refinements and a strict or loose policy of the parts are lost.

```typescript
const timestamps = z.object({ createdAt: z.date(), updatedAt: z.date() })
const address = z.object({ street: z.string(), city: z.string() })

const customerSchema = z.object({
  ...userSchema.shape,
  ...address.shape,
  ...timestamps.shape,
})
```

**On a schema with refinements,** use `.safeExtend()`. `.extend()` throws there when it replaces a field, because the refinement may depend on it. `.safeExtend()` keeps the refinement, and the compiler checks that the new field fits the old one:

```typescript
const dateRange = z.object({ from: z.date(), to: z.date() })
  .refine((range) => range.from <= range.to, { error: 'The end is before the start', path: ['to'] })

const bookingSchema = dateRange.safeExtend({ roomId: z.uuid() })
```

Reference: [Zod API - extend](https://zod.dev/api#extend) · [Zod API - safeExtend](https://zod.dev/api#safeextend)
