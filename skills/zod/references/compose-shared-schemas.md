---
title: Extract Shared Schemas into Reusable Modules
impact: MEDIUM
impactDescription: one definition per concept, so a rule changes in one place
tags: compose, reuse, modules, organization
---

## Extract Shared Schemas into Reusable Modules

When the same concept appears in several schemas (an entity ID, pagination, a money amount), define it once and import it. Share concepts, not coincidences: two fields that are both `z.string().max(100)` for different reasons should stay separate.

**Incorrect (the page limit is defined twice, with different values):**

```typescript
// api/users.ts
import { z } from 'zod'

const usersQuery = z.object({
  search: z.string().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

// api/orders.ts
const ordersQuery = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(1000).default(20),
})
```

**Correct (one schema, extended where needed):**

```typescript
// schemas/pagination.ts
import { z } from 'zod'

export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})
```

```typescript
// api/users.ts
import { z } from 'zod'
import { paginationSchema } from '@/schemas/pagination'

const usersQuery = paginationSchema.extend({
  search: z.string().optional(),
})
```

**Where to put them:**
- A schema of one feature stays in that feature. Move it to a shared folder when a second feature needs it.
- Import from the file that defines the schema, not from a `schemas/index.ts` that re-exports all of them (see `module-avoid-barrel-imports` in the `typescript` skill).
- Export the inferred type beside the schema (see `type-export-schemas-and-types`).

Reference: [Zod API - extend](https://zod.dev/api#extend)
