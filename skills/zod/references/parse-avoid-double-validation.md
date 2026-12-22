---
title: Avoid Double Validation
impact: MEDIUM
impactDescription: a second parse of transformed output can fail, and it repeats work
tags: parse, architecture, transforms, types
---

## Avoid Double Validation

After a successful parse, pass `result.data` on and accept the inferred type. The output of a schema is not always valid input for it: after a `transform`, a coercion or a codec, the same schema can reject its own result.

**Incorrect (the second parse fails: `quantity` is already a number):**

```typescript
import { z } from 'zod'

const orderSchema = z.object({
  productId: z.string(),
  quantity: z.string().transform(Number).pipe(z.number().int().positive()),
})

export async function handleOrder(formData: FormData) {
  const result = orderSchema.safeParse(Object.fromEntries(formData))
  if (!result.success) return { issues: result.error.issues }
  return createOrder(result.data)
}

async function createOrder(input: unknown) {
  const order = orderSchema.parse(input) // Invalid input: expected string, received number
  return saveOrder(order)
}
```

**Correct (parse once, the type carries the result):**

```typescript
import { z } from 'zod'

const orderSchema = z.object({
  productId: z.string(),
  quantity: z.string().transform(Number).pipe(z.number().int().positive()),
})
type OrderInput = z.infer<typeof orderSchema>

export async function handleOrder(formData: FormData) {
  const result = orderSchema.safeParse(Object.fromEntries(formData))
  if (!result.success) return { issues: result.error.issues }
  return createOrder(result.data)
}

async function createOrder(order: OrderInput) {
  return saveOrder(order)
}
```

If a function must not receive an unchecked object of the same shape, brand the schema (see `type-branded-types`).

**Validate again when the data crosses a trust boundary:** the client validated a form, but the server must still parse the request. The same holds for a queue, a cache or another service.

Reference: [Zod - Inferring types](https://zod.dev/basics#inferring-types)
