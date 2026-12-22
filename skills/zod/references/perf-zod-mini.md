---
title: Use Zod Mini Only for a Measured Bundle Limit
impact: LOW
impactDescription: unused checks are removed from the bundle, at the cost of a longer syntax
tags: perf, bundle, mini, tree-shaking
---

## Use Zod Mini Only for a Measured Bundle Limit

`zod/mini` has the same schemas as `zod`, but the checks are functions instead of methods, so a bundler can remove the unused ones. The Zod documentation measures 4.0 kB against 13.1 kB (gzip) for a small object schema. Regular Zod is the recommended default. Choose Mini when a client bundle has a strict limit and you measured that Zod matters in it. On a server the size does not matter.

**Incorrect (Zod method syntax does not exist in Mini):**

```typescript
import * as z from 'zod/mini'

const userSchema = z.object({
  // @ts-expect-error Mini schemas have no .min()
  name: z.string().min(1),
})
```

**Correct (checks are passed to `.check()`, wrappers are functions):**

```typescript
import * as z from 'zod/mini'

const userSchema = z.object({
  name: z.string().check(z.trim(), z.minLength(1), z.maxLength(100)),
  email: z.email(),
  age: z.optional(z.int().check(z.positive())),
})

const result = userSchema.safeParse(input)
```

| `zod` | `zod/mini` |
|-------|------------|
| `z.string().min(5)` | `z.string().check(z.minLength(5))` |
| `z.number().min(5)` | `z.number().check(z.gte(5))` |
| `schema.optional()` | `z.optional(schema)` |
| `schema.default(1)` | `z._default(schema, 1)` |
| `schema.extend({ ... })` | `z.extend(schema, { ... })` |
| `schema.refine(fn)` | `schema.check(z.refine(fn))` |
| `codec.encode(value)` | `z.encode(codec, value)` |

**Before you switch:**
- Mini loads no language. Every message is `Invalid input` until you call `z.config(en())` with `import { en } from 'zod/locales'`. Do not use `z.locales.en()`: Turbopack and esbuild then bundle every language.
- Do not use `zod` and `zod/mini` in the same client bundle: the first one brings all its methods.
- To keep Zod out of the first load without another syntax, load it with the form (see `perf-lazy-loading`).

Reference: [Zod Mini](https://zod.dev/packages/mini)
