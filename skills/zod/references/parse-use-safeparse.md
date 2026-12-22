---
title: Use safeParse() for User Input
impact: HIGH
impactDescription: invalid input gives a 400 with details instead of an exception and a 500
tags: parse, safeParse, error-handling, validation
---

## Use safeParse() for User Input

`parse()` throws a `ZodError` for invalid data. Invalid user input is an expected case, so use `safeParse()`: it returns a result that TypeScript forces you to check. In a request handler, an uncaught `ZodError` becomes a 500 response for what is a client error.

**Incorrect (a missing field gives a 500 response):**

```typescript
import { z } from 'zod'

const createUserSchema = z.object({
  email: z.email(),
  name: z.string().min(1),
})

export async function POST(request: Request) {
  const user = createUserSchema.parse(await request.json())
  await db.users.create(user)
  return Response.json({ success: true })
}
```

**Correct (a 400 response with the issues):**

```typescript
import { z } from 'zod'

const createUserSchema = z.object({
  email: z.email(),
  name: z.string().min(1),
})

export async function POST(request: Request) {
  // request.json() throws on malformed JSON; null fails the schema
  const body: unknown = await request.json().catch(() => null)

  const result = createUserSchema.safeParse(body)
  if (!result.success) {
    return Response.json({ issues: result.error.issues }, { status: 400 })
  }

  await db.users.create(result.data)
  return Response.json({ success: true })
}
```

**The result is a discriminated union:** `{ success: true, data }` or `{ success: false, error }`. Check `success` before you read `data`.

**Use `parse()` when invalid data is a bug or must stop the program:** environment variables at startup, scripts, tests, and data that your own code produced.

Reference: [Zod - Handling errors](https://zod.dev/basics#handling-errors)
