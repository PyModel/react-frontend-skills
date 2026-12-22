---
title: Distinguish z.input from z.infer for Transforms
impact: MEDIUM-HIGH
impactDescription: the caller sends the input type, your code receives the output type
tags: type, input, output, transform, default
---

## Distinguish z.input from z.infer for Transforms

`.transform()`, `.default()`, coercion and codecs give a schema two types. `z.infer` (the same as `z.output`) is what `parse()` returns. `z.input` is what the sender must provide. Use `z.input` for the code that builds a request or the initial values of a form.

**Incorrect (the client must send values that the server creates):**

```typescript
import { z } from 'zod'

const eventSchema = z.object({
  title: z.string(),
  startsAt: z.iso.datetime().transform((value) => new Date(value)),
  visibility: z.enum(['public', 'private']).default('private'),
})

type CreateEvent = z.infer<typeof eventSchema>

async function createEvent(body: CreateEvent) {
  await fetch('/api/events', { method: 'POST', body: JSON.stringify(body) })
}

// @ts-expect-error startsAt must be a Date, and visibility is required
createEvent({ title: 'Launch', startsAt: '2026-12-02T09:00:00Z' })
```

**Correct (each side has its own type):**

```typescript
import { z } from 'zod'

const eventSchema = z.object({
  title: z.string(),
  startsAt: z.iso.datetime().transform((value) => new Date(value)),
  visibility: z.enum(['public', 'private']).default('private'),
})

type CreateEvent = z.input<typeof eventSchema> // { title: string; startsAt: string; visibility?: ... }
type Event = z.output<typeof eventSchema> // { title: string; startsAt: Date; visibility: ... }

async function createEvent(body: CreateEvent) {
  await fetch('/api/events', { method: 'POST', body: JSON.stringify(body) })
}

createEvent({ title: 'Launch', startsAt: '2026-12-02T09:00:00Z' })

function receiveEvent(body: unknown): Event {
  return eventSchema.parse(body)
}
```

**Notes:**
- `parse()` accepts `unknown`, so the compiler does not report a wrong argument to `parse()`. Use `z.input` on the function that builds the value.
- The input type of `z.coerce.*` is `unknown`. Set it when you know it: `z.coerce.number<string>()`.

Reference: [Zod - Inferring types](https://zod.dev/basics#inferring-types)
