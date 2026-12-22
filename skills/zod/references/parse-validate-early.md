---
title: Validate at System Boundaries
impact: CRITICAL
impactDescription: invalid data is rejected where it enters, and the code behind the boundary works with known types
tags: parse, boundaries, architecture, api
---

## Validate at System Boundaries

Validate external data once, where it enters: request handlers, form actions, queue consumers, responses from other services, environment variables. The code behind that point accepts the inferred type. When the check comes late, a part of the work is already done with bad data, and the error appears far from its source.

**Incorrect (the customer is charged before the order is checked):**

```typescript
import { z } from 'zod'

export async function POST(request: Request) {
  const customerId = await requireCustomer(request)
  const body = await request.json()
  await chargeCustomer(customerId, await priceOf(body))
  return Response.json(await createOrder(customerId, body))
}

async function createOrder(customerId: string, data: unknown) {
  return saveOrder({ customerId, ...orderSchema.parse(data) }) // throws after the charge
}

const orderSchema = z.object({
  productId: z.uuid(),
  quantity: z.int().min(1).max(100),
})
```

**Correct (the handler validates, the rest receives a typed order):**

```typescript
import { z } from 'zod'

const orderSchema = z.object({
  productId: z.uuid(),
  quantity: z.int().min(1).max(100),
})
type Order = z.infer<typeof orderSchema>

export async function POST(request: Request) {
  const customerId = await requireCustomer(request)
  const body: unknown = await request.json().catch(() => null)
  const result = orderSchema.safeParse(body)
  if (!result.success) {
    return Response.json({ issues: result.error.issues }, { status: 400 })
  }
  return Response.json(await placeOrder(customerId, result.data))
}

async function placeOrder(customerId: string, order: Order) {
  await chargeCustomer(customerId, await priceOf(order))
  return saveOrder({ customerId, ...order })
}
```

**Environment variables are a boundary too.** Parse them once at startup, so that a missing value stops the deployment and not a request:

```typescript
const envSchema = z.object({
  DATABASE_URL: z.url(),
  PORT: z.coerce.number().int().min(1).default(3000), // without min(1), an empty PORT becomes 0
})

export const env = envSchema.parse(process.env)
```

A schema checks the shape, not the permission. Take the customer from the session and the price from your own data, never from the body.

Reference: [OWASP Input Validation](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html)
