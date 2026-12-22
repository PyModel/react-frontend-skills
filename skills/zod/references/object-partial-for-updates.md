---
title: Use partial() for Update Schemas
impact: MEDIUM-HIGH
impactDescription: the PATCH schema follows the base schema, and a missing field stays unchanged
tags: object, partial, exactPartial, update, patch, default
---

## Use partial() for Update Schemas

In a PATCH body every field is optional. Derive that schema with `.partial()` from the base schema, so that a new field appears in both. Start from the fields that the user may change. For PUT, which replaces the whole object, use the full schema.

**Incorrect (a hand-written copy that misses `role`):**

```typescript
import { z } from 'zod'

const userSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1),
  email: z.email(),
  role: z.enum(['editor', 'viewer']),
})

const updateUserSchema = z.object({
  name: z.string().min(1).optional(),
  email: z.email().optional(),
})

updateUserSchema.parse({ role: 'viewer' }) // {}: the change is dropped
```

**Correct (derived from the base schema, without `id`):**

```typescript
import { z } from 'zod'

const userSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1),
  email: z.email(),
  role: z.enum(['editor', 'viewer']),
})

const updateUserSchema = userSchema.omit({ id: true }).partial()

updateUserSchema.parse({ role: 'viewer' }) // { role: 'viewer' }
```

**Do not call `.partial()` on fields with `.default()`.** The default still fills a missing key, so a PATCH that changes the title also resets the status:

```typescript
const fields = z.object({ title: z.string(), status: z.enum(['draft', 'published']) })

const createPostSchema = fields.extend({ status: fields.shape.status.default('draft') })
const updatePostSchema = fields.partial()

createPostSchema.partial().parse({ title: 'New title' }) // { title: 'New title', status: 'draft' }
updatePostSchema.parse({ title: 'New title' }) // { title: 'New title' }
```

**Variants:**
- `.partial({ name: true })` makes only the listed fields optional.
- `.exactPartial()` allows a missing key but rejects `{ name: undefined }`. Use it when your code treats an explicit `undefined` as "clear the field".
- `.partial()` changes one level. For nested objects, use `z.deepPartial(schema)`.
- On a schema with a `refine`, `.partial()` throws. Derive the variants first and add the refinement to each one.

Reference: [Zod API - partial](https://zod.dev/api#partial)
