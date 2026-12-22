---
title: Use Branded Types for Domain Safety
impact: MEDIUM
impactDescription: mixing two IDs that are both strings becomes a compile error
tags: type, brand, domain, nominal
---

## Use Branded Types for Domain Safety

Two ID schemas both infer `string`, so an order ID fits where a user ID is expected. `.brand()` marks the output type. Only a value that passed the schema has the brand, so a function can require a checked value.

**Incorrect (compiles, and looks up an order with a user ID):**

```typescript
import { z } from 'zod'

const userIdSchema = z.uuid()
const orderIdSchema = z.uuid()

type OrderId = z.infer<typeof orderIdSchema> // string

declare function getOrder(id: OrderId): Promise<Order>

const userId = userIdSchema.parse('550e8400-e29b-41d4-a716-446655440000')
getOrder(userId)
```

**Correct (the compiler rejects the wrong ID):**

```typescript
import { z } from 'zod'

const userIdSchema = z.uuid().brand<'UserId'>()
const orderIdSchema = z.uuid().brand<'OrderId'>()

type OrderId = z.infer<typeof orderIdSchema> // string & z.$brand<'OrderId'>

declare function getOrder(id: OrderId): Promise<Order>

const userId = userIdSchema.parse('550e8400-e29b-41d4-a716-446655440000')
// @ts-expect-error a UserId is not an OrderId
getOrder(userId)

const orderId = orderIdSchema.parse('660e8400-e29b-41d4-a716-446655440001')
getOrder(orderId)
```

**Use the branded schema wherever the ID enters,** also inside objects:

```typescript
const orderSchema = z.object({
  id: orderIdSchema,
  customerId: userIdSchema,
})
```

A brand exists only in the type: `.brand()` returns the same schema, and the parsed value is a normal string. It does not help when two parameters have the same brand, for example `transfer(from: UserId, to: UserId)`; use an object parameter there.

**When NOT to use this pattern:** a small application with few kinds of IDs. Every literal and every test value must go through the schema.

Reference: [Zod API - Branded types](https://zod.dev/api#branded-types)
