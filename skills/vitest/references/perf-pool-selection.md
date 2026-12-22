---
title: Measure Before You Change the Pool
impact: MEDIUM
impactDescription: the fastest pool depends on the suite, and vitest doctor measures it for you
tags: perf, pool, threads, forks, vmThreads, workers, doctor
---

## Measure Before You Change the Pool

`forks` is the default and the most compatible pool. `threads` can be a little faster in larger projects, but some native modules crash in it. Let `vitest doctor` run your suite under each candidate instead of guessing.

**Incorrect (a guess, with a side effect on tests that call process.chdir()):**

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: { pool: 'threads' },
})
```

**Correct (measure, then set what it recommends):**

```bash
npx vitest doctor
```

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    pool: 'threads', // measured with vitest doctor
    maxWorkers: '50%', // for every pool; doctor also tries lower values
  },
})
```

| Pool | Runs each file in | Watch out for |
|------|-------------------|---------------|
| `forks` (default) | A child process | Slower communication with the main process |
| `threads` | A worker thread | No `process.chdir()`; native modules such as Prisma, bcrypt or canvas can crash |
| `vmThreads`, `vmForks` | A VM context in a reused worker | Leaks memory (`vmMemoryLimit` restarts workers); `instanceof` fails across contexts |

The `vm` pools load jsdom or happy-dom once per worker and give each file a new window, so they help suites where `environment` dominates the `Duration` line.

Reference: [Vitest pool](https://vitest.dev/config/pool), [vitest doctor](https://vitest.dev/guide/cli#vitest-doctor)
