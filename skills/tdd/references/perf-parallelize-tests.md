---
title: Parallelize Independent Tests
impact: MEDIUM
impactDescription: Vitest runs test files in parallel by default, and one shared database makes people switch it off
tags: perf, parallel, concurrency, workers, database
---

## Parallelize Independent Tests

Files run in parallel; the tests in one file run in sequence. Keep that default. When files share a resource, give each worker its own instead of running the files one by one.

**Incorrect (the whole suite waits, because two files use one database):**

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: { fileParallelism: false },
})
```

**Correct (one database per worker):**

```typescript
// vitest.setup.ts
import { beforeAll } from 'vitest'

// VITEST_POOL_ID is 1 to maxWorkers
const database = `test_db_${process.env.VITEST_POOL_ID}`

beforeAll(async () => {
  await connect(database)
})
```

**Correct (only the files that cannot share run in sequence):**

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    projects: [
      { test: { name: 'unit', include: ['src/**/*.test.ts'] } },
      { test: { name: 'db', include: ['tests/db/**/*.test.ts'], fileParallelism: false } },
    ],
  },
})
```

`it.concurrent` helps only tests that wait, for example for a server. Tests that calculate still run one after the other in the same thread.

Reference: [Vitest: parallelism](https://vitest.dev/guide/parallelism)
