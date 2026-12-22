---
title: Use intersection() Only When extend() Cannot Work
impact: MEDIUM
impactDescription: extend() keeps pick, omit and partial; an intersection loses them
tags: compose, intersection, and, extend, union
---

## Use intersection() Only When extend() Cannot Work

`a.and(b)` and `z.intersection(a, b)` require the value to pass both schemas. For two plain objects, use `.extend()` or a shape spread instead: the result is an object schema that you can derive from. An intersection is for the case where one side is not a plain object, such as a union.

**Incorrect (the result has no object methods):**

```typescript
import { z } from 'zod'

const documentSchema = z.object({ id: z.uuid(), title: z.string() })
const timestamps = z.object({ createdAt: z.date(), updatedAt: z.date() })

const storedDocument = documentSchema.and(timestamps)
// @ts-expect-error a ZodIntersection has no pick()
storedDocument.pick({ title: true })
```

**Correct (one object schema):**

```typescript
import { z } from 'zod'

const documentSchema = z.object({ id: z.uuid(), title: z.string() })
const timestamps = z.object({ createdAt: z.date(), updatedAt: z.date() })

const storedDocument = documentSchema.extend(timestamps.shape)
const titleOnly = storedDocument.pick({ title: true })
```

**Correct use of an intersection (common fields for every member of a union):**

```typescript
const paymentMethod = z.discriminatedUnion('method', [
  z.object({ method: z.literal('card'), token: z.string() }),
  z.object({ method: z.literal('invoice'), vatId: z.string() }),
])

const checkoutSchema = z.object({ orderId: z.uuid() }).and(paymentMethod)
```

**When both sides have the same key,** the value must satisfy both. `.extend()` replaces the field instead. If both sides transform that key to different values, the parse throws an "Unmergable intersection" error.

Reference: [Zod API - Intersections](https://zod.dev/api#intersections)
