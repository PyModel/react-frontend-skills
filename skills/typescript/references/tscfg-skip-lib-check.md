---
title: Keep Your Own Types Out of .d.ts Files Under skipLibCheck
impact: MEDIUM
impactDescription: skipLibCheck also skips your hand-written declaration files, and broken names in them become any
tags: tscfg, skipLibCheck, tsconfig, declaration-files, any
---

## Keep Your Own Types Out of .d.ts Files Under skipLibCheck

`skipLibCheck: true` is a sensible default for applications, and `tsc --init` writes it: you cannot fix the declaration files of your dependencies, and checking them costs time. But it skips every `.d.ts` file, including yours. A wrong name in a skipped file is not reported; it silently becomes `any`.

**Incorrect (typo in a hand-written declaration file, no error anywhere):**

```typescript
// types/order.d.ts, not checked under skipLibCheck
export interface OrderRow {
  id: string
  total: Mony // unresolved name: `total` is `any` wherever OrderRow is used
}
```

**Correct (application types live in `.ts` files, which are always checked):**

```typescript
// types/order.ts
export interface Money { amount: number; currency: string }

export interface OrderRow {
  id: string
  total: Money
}
```

Use `.d.ts` files only for ambient declarations, such as `declare module '*.svg'`.

**When you publish a library,** check the emitted file that your users will load. A run on the project checks only your sources:

```bash
npx tsc --ignoreConfig --noEmit dist/index.d.ts
```

To investigate duplicate or conflicting `@types` versions, which `skipLibCheck` can hide, run `npx tsc --noEmit --skipLibCheck false`.

Reference: [skipLibCheck](https://www.typescriptlang.org/tsconfig/#skipLibCheck) · [TypeScript Performance Wiki](https://github.com/microsoft/TypeScript/wiki/Performance#skipping-dts-checking)
