---
title: Export Both Schemas and Inferred Types
impact: MEDIUM
impactDescription: consumers import a named type, and client code that needs only the type does not load Zod
tags: type, export, module, organization
---

## Export Both Schemas and Inferred Types

Export the inferred type beside a shared schema. Consumers then import one name instead of repeating `z.infer<typeof ...>`. A component that needs only the type uses `import type`, which is erased, so the schema and Zod stay out of its bundle.

**Incorrect (with `verbatimModuleSyntax`, this import puts the schema and Zod in the component's bundle):**

```tsx
// schemas/user.ts
import { z } from 'zod'

export const userSchema = z.object({
  id: z.uuid(),
  name: z.string(),
})

// components/UserCard.tsx
import { userSchema } from '@/schemas/user'
import type { z } from 'zod'

export function UserCard({ user }: { user: z.infer<typeof userSchema> }) {
  return <p>{user.name}</p>
}
```

**Correct (the type has a name and its import is erased):**

```tsx
// schemas/user.ts
import { z } from 'zod'

export const userSchema = z.object({
  id: z.uuid(),
  name: z.string(),
})

export type User = z.infer<typeof userSchema>

// components/UserCard.tsx
import type { User } from '@/schemas/user'

export function UserCard({ user }: { user: User }) {
  return <p>{user.name}</p>
}
```

If the schema has transforms or defaults, export the input type too: `export type UserInput = z.input<typeof userSchema>`.

**Naming:** choose one style for the project. `userSchema` with `type User` works, and so does `const User = z.object(...)` with `type User`, because values and types have separate names.

Reference: [Zod - Inferring types](https://zod.dev/basics#inferring-types)
