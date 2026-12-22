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
  const body = await request.json()
  await chargeCustomer(body.customerId, body.total)
  return Response.json(await createOrder(body))
}

async function createOrder(data: unknown) {
  return saveOrder(orderSchema.parse(data)) // throws after the charge
}

const orderSchema = z.object({
  customerId: z.uuid(),
  total: z.number().positive(),
})
```

**Correct (the handler validates, the rest receives a typed order):**

```typescript
import { z } from 'zod'

const orderSchema = z.object({
  customerId: z.uuid(),
  total: z.number().positive(),
})
type Order = z.infer<typeof orderSchema>

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null)
  const result = orderSchema.safeParse(body)
  if (!result.success) {
    return Response.json({ issues: result.error.issues }, { status: 400 })
  }
  return Response.json(await placeOrder(result.data))
}

async function placeOrder(order: Order) {
  await chargeCustomer(order.customerId, order.total)
  return saveOrder(order)
}
```

**Environment variables are a boundary too.** Parse them once at startup, so that a missing value stops the deployment and not a request:

```typescript
const envSchema = z.object({
  DATABASE_URL: z.url(),
  PORT: z.coerce.number().int().default(3000),
})

export const env = envSchema.parse(process.env)
```

A schema checks the shape, not the permission. Still check that the user may use this `customerId`, and take prices from your own data.

Reference: [OWASP Input Validation](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html)
