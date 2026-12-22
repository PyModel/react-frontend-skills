---
title: Load Schemas With the Feature That Uses Them
impact: LOW-MEDIUM
impactDescription: keeps Zod and large schemas out of the first load of a page that rarely validates
tags: perf, lazy, import, code-splitting
---

## Load Schemas With the Feature That Uses Them

A schema that a client component imports is part of that component's bundle, together with Zod. When validation happens only after an action, import the schema in that action. The first load then contains neither.

**Incorrect (each visitor downloads Zod for a form that few people submit):**

```typescript
import { contactSchema } from '@/schemas/contact'

export async function submitContact(formData: FormData) {
  const result = contactSchema.safeParse(Object.fromEntries(formData))
  if (!result.success) return { errors: result.error.issues }
  await sendContact(result.data)
}
```

**Correct (loaded on the first submit):**

```typescript
export async function submitContact(formData: FormData) {
  const { contactSchema } = await import('@/schemas/contact')

  const result = contactSchema.safeParse(Object.fromEntries(formData))
  if (!result.success) return { errors: result.error.issues }
  await sendContact(result.data)
}
```

This works only when nothing else in the initial bundle imports the schema module or Zod. For types, use `import type`.

**You do not need this when:**
- The code runs on a server
- The schema belongs to one route: Next.js already splits the code by route
- The form validates while the user types: load the whole form component lazily instead (see `module-dynamic-imports` in the `typescript` skill)

Do not load a schema in an effect and keep it in state. That adds a render without a schema and gives no advantage over the import in the action.

Reference: [MDN import()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import)
