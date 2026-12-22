---
title: Use catch() for Fault-Tolerant Parsing
impact: MEDIUM
impactDescription: one bad field gets a fallback value instead of rejecting the whole object
tags: catch, fallback, resilience, localStorage
---

## Use catch() for Fault-Tolerant Parsing

`.catch(value)` replaces a field that fails with a fallback. Use it for data that you can lose without harm: saved preferences, filters in a URL, a new enum value from another service.

**Incorrect (one outdated value removes all preferences):**

```typescript
import { z } from 'zod'

const preferencesSchema = z.object({
  theme: z.enum(['light', 'dark']),
  fontSize: z.number().min(8).max(32),
})

const result = preferencesSchema.safeParse({ theme: 'sepia', fontSize: 14 })
const preferences = result.success ? result.data : { theme: 'light', fontSize: 16 }
// fontSize 14 is lost
```

**Correct (only the bad field changes):**

```typescript
import { z } from 'zod'

const preferencesSchema = z.object({
  theme: z.enum(['light', 'dark']).catch('light'),
  fontSize: z.number().min(8).max(32).catch(16),
})

preferencesSchema.parse({ theme: 'sepia', fontSize: 14 }) // { theme: 'light', fontSize: 14 }
```

**A `catch` hides the problem,** also a missing field. Report it with the function form when you control neither side:

```typescript
const orderStatus = z.enum(['pending', 'shipped', 'other']).catch((ctx) => {
  console.warn('Unknown order status', ctx.value)
  return 'other'
})
```

**In a list, drop the bad items** instead of failing the whole list:

```typescript
const productSchema = z.object({ id: z.string(), price: z.number() })

const productsSchema = z.array(z.unknown()).transform((items) =>
  items.flatMap((item) => {
    const product = productSchema.safeParse(item)
    return product.success ? [product.data] : []
  }),
)
```

**Do not use `catch()` for:**
- User input: the user must see the error. `z.email().catch('unknown@example.com')` stores a wrong address.
- IDs, amounts and permissions: a made-up value is worse than an error.
- Missing values only: use `.default()`, which still rejects bad values.

Reference: [Zod API - Catch](https://zod.dev/api#catch)
