---
title: Enable isolatedModules for Single-File Transpilers
impact: HIGH
impactDescription: reports constructs that SWC, esbuild, Babel and Node type stripping cannot emit per file
tags: tscfg, isolatedModules, verbatimModuleSyntax, erasableSyntaxOnly, bundlers
---

## Enable isolatedModules for Single-File Transpilers

SWC, esbuild, Babel and Oxc compile one file at a time and never see the types of other files. `isolatedModules` makes TypeScript report code that such a tool cannot compile correctly. It does not make `tsc` faster. `verbatimModuleSyntax` includes the same checks and also requires `import type` for types. `tsc --init` turns both on.

```json
{
  "compilerOptions": {
    "isolatedModules": true,
    "verbatimModuleSyntax": true,
    "noEmit": true
  }
}
```

The transpiler does not check types, so run `tsc --noEmit` as a separate step.

**Incorrect (a single-file transpiler cannot know that `User` is only a type, TS1205):**

```typescript
// index.ts
export { User } from './types'
```

**Correct (type-only re-export):**

```typescript
// index.ts
export type { User } from './types'
```

**Ambient `const enum`:** the values exist only in the declaration file, so a transpiler has nothing to inline (TS2748). Export an object instead:

```typescript
export const Status = {
  Active: 'active',
  Archived: 'archived',
} as const

export type Status = (typeof Status)[keyof typeof Status]
```

**When Node.js runs the `.ts` files directly,** add `"erasableSyntaxOnly": true`. Node only strips types, and this option reports `enum`, `namespace` with values, and constructor parameter properties, which need generated code.

Reference: [isolatedModules](https://www.typescriptlang.org/tsconfig/#isolatedModules) · [verbatimModuleSyntax](https://www.typescriptlang.org/tsconfig/#verbatimModuleSyntax) · [erasableSyntaxOnly](https://www.typescriptlang.org/tsconfig/#erasableSyntaxOnly)
