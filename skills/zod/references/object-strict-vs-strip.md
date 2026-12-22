---
title: Choose an Explicit Unknown-Key Policy
impact: MEDIUM-HIGH
impactDescription: makes rejection, stripping, or preservation of unknown keys deliberate
tags: object, strictObject, looseObject, unknown-keys
---

## Choose an Explicit Unknown-Key Policy

`z.object()` strips unrecognized keys by default. When a non-default policy matters, use the top-level object constructors: `z.strictObject()` rejects unknown keys and `z.looseObject()` preserves them.

**Default: strip unknown keys:**

```typescript
import { z } from 'zod'

const userSchema = z.object({
  id: z.string(),
  name: z.string(),
})

userSchema.parse({ id: '123', name: 'John', role: 'admin' })
// { id: '123', name: 'John' }
```

**Reject unknown keys at a closed boundary:**

```typescript
const apiRequestSchema = z.strictObject({
  action: z.string(),
  payload: z.unknown(),
})

apiRequestSchema.parse({
  action: 'create',
  payload: {},
  unexpected: true,
})
// ZodError: Unrecognized key: "unexpected"
```

**Preserve unknown keys for pass-through data:**

```typescript
const proxySchema = z.looseObject({
  id: z.string(),
})

proxySchema.parse({ id: '123', upstreamField: 'data' })
// { id: '123', upstreamField: 'data' }
```

**Incorrect (a misspelled optional key disappears without an error):**

```typescript
const settingsSchema = z.object({
  retries: z.number().optional(),
})

settingsSchema.parse({ retires: 5 })
// {}: the typo is stripped, and the default number of retries is used
```

**Correct (the typo is reported):**

```typescript
const settingsSchema = z.strictObject({
  retries: z.number().optional(),
})

settingsSchema.parse({ retires: 5 })
// ZodError: Unrecognized key: "retires"
```

**Validate additional keys:**

```typescript
const metadataSchema = z.object({
  id: z.string(),
}).catchall(z.string())
```

| Constructor | Unknown-key behavior | Typical use |
| --- | --- | --- |
| `z.object()` | Strip | General parsing and data projection |
| `z.strictObject()` | Reject | Closed API contracts and typo detection |
| `z.looseObject()` | Preserve | Proxies and intentionally extensible payloads |
| `.catchall(schema)` | Validate and preserve | Typed extension fields |

The policy applies to one object, not to the objects inside it. The methods `.strict()` and `.passthrough()` are legacy; use the constructors. Do not make a response from another service strict: a new field there would break your application.

Rejecting unknown keys does not replace authorization or an allow-list of output fields.

Reference: [Zod object schemas](https://zod.dev/api#objects)
