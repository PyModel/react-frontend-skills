---
title: Use Bail for Fast Failure in CI
impact: LOW
impactDescription: a broken build stops at the first failure instead of finishing the suite
tags: perf, bail, ci, fail-fast, retry
---

## Use Bail for Fast Failure in CI

`--bail` stops the run after a number of failed tests. Use it where only "green or not" matters, such as a merge queue. Keep it off where a person needs the full list of failures.

**Incorrect (one typo, and the whole suite still runs):**

```bash
npx vitest run
```

**Correct (stops at the first failed test):**

```bash
npx vitest run --bail=1
```

Tests that already run in other workers are aborted. A test counts as failed only after its `retry` attempts.

**When NOT to use this pattern:**
- The run also collects coverage or reports, which stay incomplete
- Sharded runs: `bail` stops only its own shard. The matrix option `fail-fast` (on by default) cancels the others

Reference: [Vitest bail](https://vitest.dev/config/bail)
