---
title: Disable Test Isolation When Safe
impact: HIGH
impactDescription: files share one environment and module graph per worker instead of building both for every file
tags: perf, isolation, isolate, doctor, configuration
---

## Disable Test Isolation When Safe

By default every test file gets a new worker, a new environment and new module instances. `isolate: false` reuses them, which helps most in suites with many small DOM test files. The price: state from one file is visible in the next.

**Incorrect (switched off without a check; a stub in one file breaks another):**

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: { isolate: false },
})
```

**Correct (measure and check first):**

```bash
# Runs the suite with each option, and isolate: false twice in shuffled order
npx vitest doctor
```

**Correct (share only the files that are safe):**

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'unit',
          include: ['src/**/*.test.{ts,tsx}'],
          exclude: ['src/**/*.isolated.test.{ts,tsx}'],
          isolate: false,
        },
      },
      { test: { name: 'isolated', include: ['src/**/*.isolated.test.{ts,tsx}'] } },
    ],
  },
})
```

A file needs isolation when it:

- changes module-level state, or needs a fresh module for `vi.mock`
- calls `vi.stubGlobal` or `vi.stubEnv` and does not undo it in `afterEach`. The options `unstubGlobals` and `unstubEnvs` undo it only before the next test, so the imports of the next file still see the stub
- patches prototypes, or adds listeners to `process` or `window`

`isolate` has no effect on the `vmThreads` and `vmForks` pools.

Reference: [Vitest: per-file isolation](https://vitest.dev/guide/recipes/disable-isolation)
