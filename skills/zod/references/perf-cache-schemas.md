---
title: Create Schemas Once, Outside Hot Paths
impact: MEDIUM
impactDescription: the first parse of each schema instance generates its parser; a reused instance does it once
tags: perf, cache, hot-path, react, memoization
---

## Create Schemas Once, Outside Hot Paths

Define a schema at module level. Zod prepares and generates a specialized parser the first time that an object schema parses. A schema that you build inside a function, a loop or a component repeats that work for each call, and it costs far more than the parse itself.

**Incorrect (builds the same schema for every item):**

```typescript
import { z } from 'zod'

function validateRows(rows: unknown[]) {
  return rows.map((row) => {
    const rowSchema = z.object({ id: z.string(), value: z.number() })
    return rowSchema.safeParse(row)
  })
}
```

**Correct (one instance):**

```typescript
import { z } from 'zod'

const rowSchema = z.object({ id: z.string(), value: z.number() })

function validateRows(rows: unknown[]) {
  return rows.map((row) => rowSchema.safeParse(row))
}
```

**When the schema depends on a prop,** build it with `useMemo`, or leave it to the React Compiler if the project uses it. If only one limit changes, a check after the parse is often simpler.

```tsx
import { useMemo } from 'react'
import { z } from 'zod'

function useBookingSchema(maxGuests: number) {
  return useMemo(() => z.object({ guests: z.int().min(1).max(maxGuests) }), [maxGuests])
}
```

**When the schema comes from configuration,** cache it per configuration object. A `WeakMap` releases the schema with its key:

```typescript
interface FormConfig { fields: readonly string[] }

const schemas = new WeakMap<FormConfig, z.ZodObject>()

function schemaFor(config: FormConfig): z.ZodObject {
  let schema = schemas.get(config)
  if (!schema) {
    schema = z.object(Object.fromEntries(config.fields.map((field) => [field, z.string()])))
    schemas.set(config, schema)
  }
  return schema
}
```

Do not use a `Map` with keys that a user controls: it grows without a limit.

Reference: [Zod - Defining a schema](https://zod.dev/basics#defining-a-schema)
