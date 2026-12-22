---
title: Enable Parallel Test Execution
impact: CRITICAL
impactDescription: runs independent tests at the same time and exposes hidden dependencies between them
tags: arch, parallel, workers, performance, configuration
---

## Enable Parallel Test Execution

Playwright runs test files in parallel, but tests inside one file run in order. Set `fullyParallel: true` to run every test in parallel, also across shards. When a few tests share a resource, lock that resource instead of slowing the whole suite.

**Incorrect (the whole suite is serial because two tests share an account):**

```typescript
// playwright.config.ts
export default defineConfig({
  workers: 1,
  fullyParallel: false,
});
```

**Correct (parallel by default):**

```typescript
// playwright.config.ts
export default defineConfig({
  fullyParallel: true,
  // undefined = half of the logical CPU cores
  workers: process.env.CI ? 1 : undefined,
});
```

The Playwright team recommends one worker per CI machine: each test gets the full machine, and timing stays stable. Scale CI with more machines (see [perf-sharding](perf-sharding.md)). Raise `workers` only on a large runner, after you check that tests do not become flaky.

**Tests that share one resource: use a lock (Playwright 1.63+):**

Tests with the same `lock` name run one at a time, across files, workers and projects. Everything else stays parallel.

```typescript
test('updates billing address', { lock: 'billing-account' }, async ({ page }) => {
  // ...
});

test.describe('plan changes', { lock: ['billing-account', 'stripe-sandbox'] }, () => {
  // every test here holds both locks
});

// A whole file (Playwright 1.64+)
test.describe.configure({ lock: 'user-settings' });

// Nothing else runs at the same time (Playwright 1.65+)
test('restarts the server', { lock: '-exclusive-' }, async ({ page }) => {
  // ...
});
```

A lock covers one test run on one machine. Shards on other machines do not see it, so give each shard its own account or sandbox. In a file that is not fully parallel, a lock on any test is held for the whole file.

**Find hidden test-order dependencies with `--shuffle` (Playwright 1.64+):**

```bash
npx playwright test --shuffle            # prints the seed
npx playwright test --shuffle 271828182  # repeats that order
```

A test that only passes after another test ran is not isolated. Fix it instead of pinning the order with `test.describe.serial`.

Reference: [Parallelism](https://playwright.dev/docs/test-parallel) · [Workers on CI](https://playwright.dev/docs/ci#workers)
