---
title: Never Trust JSON.parse Output
impact: CRITICAL
impactDescription: JSON.parse() and response.json() return any, so a changed shape reaches your code unchecked
tags: parse, json, localStorage, fetch, type-safety
---

## Never Trust JSON.parse Output

`JSON.parse()` and `response.json()` return `any`. The compiler accepts every property access, and a renamed or missing field fails later, far from the cause. Parse the value with a schema before use. That includes files, `localStorage` and your own API: an older version of your app may have written the data.

**Incorrect (no check, and corrupt JSON breaks the page on every visit):**

```typescript
function readCart() {
  return JSON.parse(localStorage.getItem('cart') ?? '[]')
}

const quantity = readCart()[0].quantity // no type error, throws for an empty cart
```

**Correct (shape and syntax are checked):**

```typescript
import { z } from 'zod'

const cartSchema = z.array(z.object({
  productId: z.string(),
  quantity: z.number().int().positive(),
}))

function parseJson<T extends z.ZodType>(schema: T, text: string) {
  let value: unknown
  try {
    value = JSON.parse(text)
  } catch {
    value = undefined // not JSON: let the schema reject it
  }
  return schema.safeParse(value)
}

function readCart(): z.infer<typeof cartSchema> {
  const result = parseJson(cartSchema, localStorage.getItem('cart') ?? '[]')
  return result.success ? result.data : []
}
```

**For a response,** check the status first, because an error body has another shape:

```typescript
const userSchema = z.object({ id: z.string(), name: z.string() })

async function fetchCurrentUser() {
  const response = await fetch('/api/user')
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return userSchema.parse(await response.json())
}
```

Reference: [Zod - Parsing data](https://zod.dev/basics#parsing-data) · [MDN JSON.parse](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/parse)
