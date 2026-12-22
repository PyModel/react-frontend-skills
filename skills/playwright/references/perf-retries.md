---
title: Use Retries to Detect and Diagnose Flakiness
impact: MEDIUM
impactDescription: separates flaky tests from broken ones and records evidence for the fix
tags: perf, retries, flaky, reliability, configuration
---

## Use Retries to Detect and Diagnose Flakiness

A test that fails and then passes on a retry is reported as *flaky*. Use a small number of retries on CI to find such tests, keep a trace of the failed attempt, and then fix the cause. By default a run with flaky tests exits with code 0, so nobody notices them unless you make them visible.

**Incorrect (retries hide the problem):**

```typescript
// playwright.config.ts
export default defineConfig({
  retries: 5, // also locally, without a trace
});
```

**Correct (retry, record, and fail on flaky tests):**

```typescript
// playwright.config.ts
export default defineConfig({
  retries: process.env.CI ? 2 : 0,
  // Same as --fail-on-flaky-tests
  failOnFlakyTests: !!process.env.CI,
  // 'on-first-retry' would record the retry, which passes when the test is flaky
  use: { trace: 'retain-on-first-failure' },
});
```

If the suite already has flaky tests, start without `failOnFlakyTests`, track the "flaky" section of the HTML report, and turn it on when the list is empty.

**Retry infrastructure failures more than assertions (Playwright 1.66+):** an entry with a `condition` applies when an error message matches. The largest matching `count` wins.

```typescript
export default defineConfig({
  retries: [
    { count: 1 },
    { count: 3, condition: /Target crashed|worker process exited unexpectedly/ },
  ],
});
```

**Different number for one group:**

```typescript
test.describe('third-party sandbox', () => {
  test.describe.configure({ retries: 1 });

  test('completes the sandbox callback', async ({ page }) => {
    // ...
  });
});
```

**Usual causes of a flaky test:** a fixed sleep ([wait-avoid-hard-waits](wait-avoid-hard-waits.md)), a one-time check ([wait-web-first-assertions](wait-web-first-assertions.md)), a click before hydration ([next-wait-hydration](next-wait-hydration.md)), or shared data ([arch-cleanup-state](arch-cleanup-state.md)). To reproduce one, run `npx playwright test --repeat-each=20 -g "name"`.

Reference: [Playwright retries](https://playwright.dev/docs/test-retries)
