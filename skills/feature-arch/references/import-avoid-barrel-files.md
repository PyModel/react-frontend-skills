---
title: Avoid Barrel Files Inside Features
impact: MEDIUM-HIGH
impactDescription: one import does not load a whole folder in the dev server and in tests
tags: import, barrel-files, tree-shaking, side-effects, vite
---

## Avoid Barrel Files Inside Features

The only index of a feature is its public API. Do not add an `index.ts` to `components/`, `hooks/` or `utils/`, and do not use `export *`. An index loads every module that it re-exports.

**Incorrect (a chain of indexes that exports everything):**

```typescript
// src/features/user/components/index.ts
export * from './user-avatar'
export * from './user-activity-chart' // Registers a chart library when it loads

// src/features/user/index.ts
export * from './components'
export * from './hooks'
```

**Correct (one index, with the names that others need):**

```typescript
// src/features/user/index.ts
export { UserAvatar } from './components/user-avatar'
export { useUser } from './hooks/use-user'
```

- **Production:** the bundler removes unused exports from both forms. It keeps a module that does work at the top level, also when nobody uses its exports, unless `package.json` has `"sideEffects": false`.
- **Development and tests:** each module behind the index is loaded and transformed, whether you use it or not.
- **`export *`** also makes each new helper public without a decision.

For a heavy module that few pages use, do not put it in the index. Load the file from the page with a dynamic `import()`.

Reference: [Bulletproof React - project structure](https://github.com/alan2207/bulletproof-react/blob/master/docs/project-structure.md) · [FSD - issues with index files](https://feature-sliced.design/docs/reference/public-api#issues-with-index-files)
