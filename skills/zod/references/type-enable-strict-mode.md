---
title: Keep TypeScript Strict Mode On
impact: HIGH
impactDescription: without strict, null and undefined pass the types that z.infer produces
tags: type, typescript, strict, configuration
---

## Keep TypeScript Strict Mode On

Zod requires `strict`. TypeScript 7 turns it on by default, so the usual cause of a problem is an old `"strict": false` or `"strictNullChecks": false` in `tsconfig.json`. Without `strictNullChecks`, `null` and `undefined` fit every inferred type, and `.optional()` and `.nullable()` disappear from it.

**Incorrect (compiles, and `toUpperCase` throws for a missing nickname):**

```json
{
  "compilerOptions": {
    "strict": false
  }
}
```

```typescript
import { z } from 'zod'

const userSchema = z.object({
  name: z.string(),
  nickname: z.string().optional(),
})

function badge(user: z.infer<typeof userSchema>) {
  // @ts-expect-error reported only under strict
  return user.nickname.toUpperCase()
}
```

**Correct (the compiler asks for the missing case):**

```json
{
  "compilerOptions": {
    "strict": true
  }
}
```

```typescript
import { z } from 'zod'

const userSchema = z.object({
  name: z.string(),
  nickname: z.string().optional(),
})

function badge(user: z.infer<typeof userSchema>) {
  return (user.nickname ?? user.name).toUpperCase()
}
```

Zod is tested with TypeScript 5.5 and later. For the other compiler options, see the `typescript` skill.

Reference: [Zod Requirements](https://zod.dev/#requirements)
