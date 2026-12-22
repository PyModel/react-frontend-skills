---
title: Vitest 5 Runtime Semantics
impact: HIGH
impactDescription: prevents options, matchers and import paths that Vitest 5 does not have
tags: vitest, vitest-5, setup, concurrency, browser-mode, entry-points, worker-id
---

## Vitest 5 Runtime Semantics

Write Vitest 5 code against these facts.

- **Concurrency.** There is no `test.sequential`, `describe.sequential` or `sequential` option. A test or suite opts out of inherited concurrency with `concurrent: false`. The global switch is `sequence.concurrent`.
- **Browser Mode text matchers.** `toHaveTextContent` compares the full string and does not accept a RegExp. `toMatchTextContent` matches a part or a RegExp.
- **Worker ids.** `VITEST_POOL_ID` is `1` to `maxWorkers`; use it to name a resource per worker. `VITEST_WORKER_ID` also starts at 1, but goes up with every new worker, so with isolation it is different in every file.
- **Entry points.** Import from `vitest`, `vitest/config`, `vitest/node` (reporters, coverage, programmatic runs), `vitest/runtime` (environments) and `vitest/browser`. The runner is `TestRunner` from `vitest`.
- **Vite.** `vite` is a peer dependency. Vitest uses the version in your project. List it in `devDependencies`; Yarn does not install peers by itself.
- **Config lookup.** Vitest does not search parent directories for a config file. From a subfolder, pass `--config`.

**Incorrect (`describe.sequential` is not a function, and the matcher rejects a RegExp):**

```typescript
import { page } from 'vitest/browser'

describe.sequential('flow', () => {
  test('shows text', async () => {
    await expect.element(page.getByRole('status')).toHaveTextContent(/Saving/)
  })
})
```

**Correct:**

```typescript
import { page } from 'vitest/browser'

describe('flow', { concurrent: false }, () => {
  test('shows text', async () => {
    await expect.element(page.getByRole('status')).toMatchTextContent(/Saving/)
    await expect.element(page.getByRole('status')).toHaveTextContent('Saving...')
  })
})
```

```typescript
// One database per worker: test_db_1 … test_db_<maxWorkers>
const db = `test_db_${process.env.VITEST_POOL_ID}`
```

Reference: [Vitest guide](https://vitest.dev/guide/)
