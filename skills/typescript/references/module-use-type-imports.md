---
title: Use Type-Only Imports for Types
impact: MEDIUM-HIGH
impactDescription: the import is erased, so the module is not loaded for its types
tags: module, imports, type-imports, verbatimModuleSyntax, side-effects
---

## Use Type-Only Imports for Types

With `verbatimModuleSyntax` (see `tscfg-isolate-modules`), every import without `type` stays in the output, and importing a type without it is an error (TS1484). Write `import type` for a statement that imports only types: the whole statement is erased. A statement with only inline `type` names still becomes `import {} from './database'`, which loads the module and runs its side effects.

**Incorrect (the output still imports `./database` and opens the connection):**

```typescript
// database.ts connects when it is loaded
import { type DatabaseConfig } from './database'

export interface AppConfig {
  db: DatabaseConfig
}
```

**Correct (nothing is left in the output):**

```typescript
import type { DatabaseConfig } from './database'

export interface AppConfig {
  db: DatabaseConfig
}
```

**Types and values from the same module:** inline `type` is fine, because the module is loaded for the value anyway.

```typescript
import { createUser, type User } from './user'
```

**Enforce it** in ESLint with `@typescript-eslint/consistent-type-imports` and `@typescript-eslint/no-import-type-side-effects`. The second one reports a statement that has only inline `type` names.

Reference: [verbatimModuleSyntax](https://www.typescriptlang.org/tsconfig/#verbatimModuleSyntax) · [no-import-type-side-effects](https://typescript-eslint.io/rules/no-import-type-side-effects/)
