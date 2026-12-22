---
title: Use z.unknown() Instead of z.any()
impact: HIGH
impactDescription: z.any() turns off type checking for the field; z.unknown() requires a check before use
tags: schema, unknown, any, type-safety
---

## Use z.unknown() Instead of z.any()

`z.any()` infers `any`, which disables checking for the value and everything read from it. `z.unknown()` accepts the same input but infers `unknown`, so the compiler asks for a check first.

**Incorrect (compiles, and throws when the payload has another shape):**

```typescript
import { z } from 'zod'

const eventSchema = z.object({
  type: z.string(),
  payload: z.any(),
})

function handleEvent(event: z.infer<typeof eventSchema>) {
  console.log(event.payload.user.id)
}
```

**Correct (the payload must be parsed before use):**

```typescript
import { z } from 'zod'

const eventSchema = z.object({
  type: z.string(),
  payload: z.unknown(),
})

const userPayload = z.object({ user: z.object({ id: z.string() }) })

function handleEvent(event: z.infer<typeof eventSchema>) {
  // @ts-expect-error payload is unknown
  console.log(event.payload.user.id)

  const payload = userPayload.safeParse(event.payload)
  if (payload.success) console.log(payload.data.user.id)
}
```

**Better, when you know the possible events:** use a discriminated union, and each `type` gets its own payload type.

```typescript
import { z } from 'zod'

const eventSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('user.created'),
    payload: z.object({ userId: z.string(), email: z.email() }),
  }),
  z.object({
    type: z.literal('order.placed'),
    payload: z.object({ orderId: z.string(), amount: z.number() }),
  }),
])
```

For a value that only has to be valid JSON, use `z.json()`.

Reference: [Zod API - unknown](https://zod.dev/api#unknown)
