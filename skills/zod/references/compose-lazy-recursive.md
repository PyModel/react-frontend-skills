---
title: Use Getters for Recursive Schemas
impact: MEDIUM
impactDescription: the recursive type is inferred, and the result stays an object schema
tags: compose, recursive, getter, lazy, trees, json
---

## Use Getters for Recursive Schemas

For an object that contains itself (a category tree, nested comments), define the recursive key with a getter. Zod infers the type, and `.pick()`, `.omit()` and `.extend()` still work. With `z.lazy()` you must write the type by hand and annotate the schema as `z.ZodType<T>`, which removes the object methods.

**Incorrect (a second definition of the type, and no object methods):**

```typescript
import { z } from 'zod'

interface Category {
  name: string
  children: Category[]
}

const categorySchema: z.ZodType<Category> = z.object({
  name: z.string(),
  children: z.lazy(() => z.array(categorySchema)),
})
```

**Correct (inferred):**

```typescript
import { z } from 'zod'

const categorySchema = z.object({
  name: z.string(),
  get children() {
    return z.array(categorySchema)
  },
})

type Category = z.infer<typeof categorySchema> // { name: string; children: Category[] }

const categoryName = categorySchema.pick({ name: true })
```

**If TypeScript reports "implicitly has return type 'any'" (TS7023),** annotate the getter:

```typescript
const commentSchema = z.object({
  text: z.string(),
  get replies(): z.ZodOptional<z.ZodArray<typeof commentSchema>> {
    return z.optional(z.array(commentSchema))
  },
})
```

**For recursion without an object,** such as a nested list, use `z.lazy()` with a type annotation. For any JSON value, use the built-in `z.json()`.

**Limit untrusted input.** Zod parses nested values recursively, so a small body with thousands of levels makes `safeParse()` throw a `RangeError`. A size limit alone does not prevent that. Catch the error at the endpoint, or reject deep input before the parse.

Reference: [Zod API - Recursive objects](https://zod.dev/api#recursive-objects)
