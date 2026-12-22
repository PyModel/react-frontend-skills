---
title: Configure Timeouts Appropriately
impact: MEDIUM
impactDescription: raises the limit only where work is slow, and stops a hanging run
tags: wait, timeout, configuration, playwright-config, timing
---

## Configure Timeouts Appropriately

A test may take 30 s and an assertion may retry for 5 s. Keep these defaults and extend the few places that need more. A high global timeout makes every real failure slow. Actions and navigations have no limit of their own; the test timeout stops them.

**Incorrect (high limits for the whole suite because one page is slow):**

```typescript
// playwright.config.ts
export default defineConfig({
  timeout: 180_000,
  expect: { timeout: 60_000 }, // every wrong assertion now takes a minute to fail
});
```

**Correct (extend the slow step only):**

```typescript
// tests/reports.spec.ts
test('generates large report', async ({ page }) => {
  test.slow(); // triples the test timeout; test.setTimeout(120_000) sets it

  await page.goto('/reports/generate');
  await page.getByRole('button', { name: 'Generate Full Report' }).click();
  await expect(page.getByText('Report ready')).toBeVisible({ timeout: 60_000 });
});
```

```typescript
// playwright.config.ts
export default defineConfig({
  // Stops the whole run, for example when a server hangs
  globalTimeout: process.env.CI ? 30 * 60_000 : undefined,
  use: {
    // Optional: name the slow action instead of "Test timeout exceeded"
    actionTimeout: 10_000,
    navigationTimeout: 20_000,
  },
});
```

| Option | Default | Covers |
|--------|---------|--------|
| `timeout` | 30 s | test function, fixture setup and `beforeEach` together |
| `expect.timeout` | 5 s | one retrying assertion |
| `use.actionTimeout` | none | one action such as `click` |
| `use.navigationTimeout` | none | one navigation such as `goto` |
| `globalTimeout` | none | the whole run |

To see where a slow test spends its time, open its trace (see [debug-trace-viewer](debug-trace-viewer.md)).

Reference: [Playwright timeouts](https://playwright.dev/docs/test-timeouts)
