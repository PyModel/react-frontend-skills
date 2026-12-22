---
title: Use default() for Optional Fields with Defaults
impact: MEDIUM
impactDescription: one place for the default value, and a type without undefined
tags: default, prefault, optional, nullish, configuration
---

## Use default() for Optional Fields with Defaults

Put the default value of a missing field in the schema. The output type is then required, and no consumer repeats `?? 5000`.

**Incorrect (each consumer has its own default):**

```typescript
import { z } from 'zod'

const configSchema = z.object({
  timeout: z.number().optional(),
})
type Config = z.infer<typeof configSchema>

const requestTimeout = (config: Config) => config.timeout ?? 5000
const uploadTimeout = (config: Config) => config.timeout ?? 3000
```

**Correct (the schema has the default):**

```typescript
import { z } from 'zod'

const configSchema = z.object({
  timeout: z.number().default(5000),
  retries: z.number().default(3),
})

configSchema.parse({ retries: 1 }) // { timeout: 5000, retries: 1 }
```

**`null` does not get the default.** `.default()` replaces only `undefined`, also after `.nullable()` or `.nullish()`. Convert `null` yourself:

```typescript
z.string().nullish().default('none').parse(null) // null
z.string().nullish().transform((value) => value ?? 'none').parse(null) // 'none'
```

**Nested objects need `.prefault()`.** The value of `.default()` is returned as it is, without a parse. The value of `.prefault()` is parsed, so the inner defaults apply:

```typescript
const theme = z.object({ mode: z.enum(['light', 'dark']).default('light') })

z.object({ theme: theme.prefault({}) }).parse({}) // { theme: { mode: 'light' } }
z.object({ theme: theme.default({ mode: 'dark' }) }).parse({}) // the complete output value is required
```

**Use a function for a value that must be new each time:** `z.uuid().default(() => crypto.randomUUID())`. An object default with nested arrays also needs one, because Zod copies only the first level.

Do not build a PATCH schema from fields with defaults (see `object-partial-for-updates`).

Reference: [Zod API - Defaults](https://zod.dev/api#defaults) · [Zod API - Prefaults](https://zod.dev/api#prefaults)
