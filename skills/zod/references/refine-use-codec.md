---
title: Use z.codec() for Bidirectional Transformations
impact: LOW-MEDIUM
impactDescription: one schema owns the decode and the encode direction, and both are checked
tags: codec, transform, encode, decode, serialization
---

## Use z.codec() for Bidirectional Transformations

When the same data crosses a boundary in both directions (JSON string and `Date`, stored text and an object), define a codec: an input schema, an output schema, and a `decode` and `encode` function. A one-way `.transform()` needs a separate function for the way back, and nothing keeps the two in step.

**Incorrect (the way back is separate and unchecked):**

```typescript
import { z } from 'zod'

const eventSchema = z.object({
  title: z.string(),
  startsAt: z.iso.datetime().transform((value) => new Date(value)),
})

const toJson = (event: z.infer<typeof eventSchema>) => ({
  title: event.title,
  startsAt: event.startsAt.toString(), // not an ISO string, the next read fails
})
```

**Correct (one schema for both directions):**

```typescript
import { z } from 'zod'

const isoDate = z.codec(z.iso.datetime(), z.date(), {
  decode: (text) => new Date(text),
  encode: (date) => date.toISOString(),
})

const eventSchema = z.object({
  title: z.string(),
  startsAt: isoDate,
})

const event = eventSchema.parse({ title: 'Launch', startsAt: '2026-12-02T09:00:00Z' }) // startsAt: Date
const json = eventSchema.encode(event) // startsAt: '2026-12-02T09:00:00.000Z'
```

**Notes:**
- `parse()` runs the decode direction. `decode()` does the same with a typed input. Both directions validate with both schemas.
- Use `safeDecode()` and `safeEncode()` for a result object, and `decodeAsync()` and `encodeAsync()` when a function is async. The sync methods throw on a promise.
- `encode()` throws when the schema contains a `.transform()`, because a transform has no way back. Replace it with a codec.
- Zod does not ship ready codecs such as ISO date or base64. Copy the ones that you need from the documentation.

Reference: [Zod - Codecs](https://zod.dev/codecs)
