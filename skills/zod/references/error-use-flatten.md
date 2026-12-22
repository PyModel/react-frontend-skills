---
title: Use Error Formatting Helpers
impact: MEDIUM-HIGH
impactDescription: gives a form the messages per field without custom grouping code
tags: error, flattenError, treeifyError, prettifyError, forms
---

## Use Error Formatting Helpers

`error.issues` is a flat list. Zod has a helper for each way to show it:

| Helper | Use |
|--------|-----|
| `z.flattenError(error)` | A form with one level: `{ formErrors, fieldErrors }` |
| `z.treeifyError(error)` | Nested objects and arrays |
| `z.prettifyError(error)` | Text for logs and command-line tools |

The methods `error.flatten()` and `error.format()` are deprecated. A second argument maps each issue: `z.flattenError(error, (issue) => issue.code)` returns codes that the client can translate.

**Incorrect (`flattenError` loses the position in a nested form):**

```typescript
import { z } from 'zod'

const orderSchema = z.object({
  items: z.array(z.object({ quantity: z.number().positive('Must be positive') })),
})

const result = orderSchema.safeParse({ items: [{ quantity: 1 }, { quantity: -1 }] })
if (!result.success) {
  z.flattenError(result.error).fieldErrors // { items: ['Must be positive'] }: which item?
}
```

**Correct (`treeifyError` keeps the structure):**

```typescript
import { z } from 'zod'

const orderSchema = z.object({
  items: z.array(z.object({ quantity: z.number().positive('Must be positive') })),
})

const result = orderSchema.safeParse({ items: [{ quantity: 1 }, { quantity: -1 }] })
if (!result.success) {
  const tree = z.treeifyError(result.error)
  tree.properties?.items?.items?.[1]?.properties?.quantity?.errors // ['Must be positive']
}
```

**For a flat form:**

```typescript
const loginSchema = z.object({ email: z.email(), password: z.string().min(1) })

const login = loginSchema.safeParse({ email: 'ada', password: '' })
if (!login.success) {
  const { formErrors, fieldErrors } = z.flattenError(login.error)
  // fieldErrors.email: string[] | undefined
  // formErrors: issues without a path, for example from a refine on the object
}
```

With `@hookform/resolvers/zod`, read `formState.errors` instead: the resolver does its own mapping.

Reference: [Zod - Formatting errors](https://zod.dev/error-formatting)
