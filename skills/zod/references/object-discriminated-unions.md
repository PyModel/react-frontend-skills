---
title: Use Discriminated Unions for Tagged Objects
impact: MEDIUM-HIGH
impactDescription: reports the wrong field of the matching variant instead of one "Invalid input" for the whole object
tags: object, discriminatedUnion, union, errors, narrowing
---

## Use Discriminated Unions for Tagged Objects

When objects share a tag field (`type`, `status`, `kind`), use `z.discriminatedUnion()`. Zod reads the tag, picks one variant, and reports the errors of that variant. `z.union()` tries the variants in order. When several fail, it gives one `invalid_union` issue with an empty path, which a form or a log cannot use. TypeScript narrows the inferred type in both cases.

**Incorrect (one issue without a path):**

```typescript
import { z } from 'zod'

const notificationSchema = z.union([
  z.object({ channel: z.literal('email'), address: z.email() }),
  z.object({ channel: z.literal('push'), deviceToken: z.string() }),
])

notificationSchema.safeParse({ channel: 'email' })
// path: [], message: 'Invalid input'
```

**Correct (the issue names the missing field):**

```typescript
import { z } from 'zod'

const notificationSchema = z.discriminatedUnion('channel', [
  z.object({ channel: z.literal('email'), address: z.email() }),
  z.object({ channel: z.literal('push'), deviceToken: z.string() }),
])

notificationSchema.safeParse({ channel: 'email' })
// path: ['address'], message: 'Invalid input: expected string, received undefined'

type Notification = z.infer<typeof notificationSchema>

function describeTarget(notification: Notification): string {
  switch (notification.channel) {
    case 'email':
      return notification.address
    case 'push':
      return notification.deviceToken
  }
}
```

- The tag can be a literal, an enum, `null` or `undefined`. One variant can cover several values: `z.literal(['sms', 'whatsapp'])`.
- A discriminated union can be a member of another one.
- Use `z.union()` for values without a common tag, for example `z.union([z.string(), z.number()])`.

To make the `switch` fail to compile when a variant is added, see `safety-exhaustive-checks` in the `typescript` skill.

Reference: [Zod API - Discriminated unions](https://zod.dev/api#discriminated-unions)
