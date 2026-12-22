---
title: Rerun Only Affected or Failed Tests Locally
impact: MEDIUM
impactDescription: skips unchanged tests between runs without needing git
tags: perf, since-last-run, last-failed, affected-tests, cache, local-dev
---

## Rerun Only Affected or Failed Tests Locally

Vitest records which files each test loaded, and can select tests from that record. It does not need git, so it also works right after a commit, in a new worktree or outside a repository.

**Incorrect (hand-picked files miss a test that depends on the change):**

```bash
npx vitest run src/cart/cart.test.ts src/cart/totals.test.ts
```

**Correct (rerun what the last edit could affect):**

```bash
# The first run executes everything and records the loaded files.
# Later runs execute only tests whose recorded files changed or were deleted.
npx vitest run --since-last-run
```

The records include dynamic imports, mocks, setup files and snapshot files. A new or never-recorded test file always runs, and a test file that failed on its last run keeps running until it passes. Each run with the option updates the records of the tests it ran, so only the next edit selects tests again. A plain `vitest run` does not update them.

**Rerun only the failures from the last run:**

```bash
npx vitest run --last-failed

# combine with other filters
npx vitest run --last-failed -t login
```

**Notes:**

- The records do not see a file that no test loaded, such as a new `.env` file, or one that a test reads with `fs`. Run plain `vitest run` before you push. In 5.1.2 `--clearCache` does not delete the file records, although the docs say so.
- Use these for local feedback loops. Keep `vitest run` (full suite) in CI so a changed dependency outside the recorded files cannot hide a failure; see [perf-run-mode-ci](perf-run-mode-ci.md).
- To test what a branch changed, use `vitest run --changed origin/main`, which compares with git.

Reference: [Running only affected tests](https://vitest.dev/guide/recipes/affected-tests), [CLI](https://vitest.dev/guide/cli)
