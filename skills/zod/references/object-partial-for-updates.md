---
title: Use partial() for Update Schemas
impact: MEDIUM-HIGH
impactDescription: the PATCH schema follows the base schema, and a missing field stays unchanged
tags: object, partial, exactPartial, update, patch, default
---

## Use partial() for Update Schemas

In a PATCH body every field is optional. Derive that schema from the base schema, so that the checks of a field stay the same in both: `.pick()` the fields that the caller may change, then call `.partial()`. For PUT, which replaces the whole object, use the full schema.

**Incorrect (a hand-written copy that lost the `min(1)` of `name`):**

```typescript
import { z } from 'zod'

const userSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1),
  email: z.email(),
  role: z.enum(['editor', 'viewer']),
})

const updateUserSchema = z.object({
  name: z.string().optional(),
  email: z.email().optional(),
})

updateUserSchema.parse({ name: '' }) // passes, and the update clears the name
```

**Correct (derived from the base schema, only the fields that the caller may change):**

```typescript
import { z } from 'zod'

const userSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1),
  email: z.email(),
  role: z.enum(['editor', 'viewer']),
})

const updateUserSchema = userSchema.pick({ name: true, email: true }).partial()

updateUserSchema.safeParse({ name: '' }).success // false
updateUserSchema.parse({ name: 'Ada', role: 'editor' }) // { name: 'Ada' }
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
