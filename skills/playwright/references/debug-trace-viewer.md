---
title: Use Trace Viewer for Failed Tests
impact: LOW-MEDIUM
impactDescription: replays a CI failure step by step without running it again
tags: debug, trace, viewer, debugging, failure-analysis
---

## Use Trace Viewer for Failed Tests

A trace records every action with DOM snapshots, network requests, console output and the source line. For a failure on CI it is the first thing to open. Record it only for failures, because it makes tests slower and the files are large.

**Incorrect (`on` records every test):**

```typescript
// playwright.config.ts
export default defineConfig({
  use: { trace: 'on' },
});
```

**Correct (record the first retry):**

```typescript
// playwright.config.ts
export default defineConfig({
  retries: process.env.CI ? 2 : 0,
  use: { trace: 'on-first-retry' },
});
```

| Mode | Records | Use it when |
|------|---------|-------------|
| `on-first-retry` | the first retry | default choice, needs `retries` |
| `retain-on-failure` | every run, keeps failures | there are no retries |
| `retain-on-first-failure` | the first run, keeps failures | a flaky test passes on the retry |
| `retain-on-failure-and-retries` | every run, keeps failures and retries | you compare the failed and the passed attempt |

**Open a trace:**

```bash
npx playwright show-report                          # HTML report, then the trace link of the test
npx playwright show-trace path/to/trace.zip         # own window
npx playwright show-trace --port 0 path/to/trace.zip  # browser tab
```

[trace.playwright.dev](https://trace.playwright.dev) opens a trace by drag and drop. It loads the file in your browser and does not upload it.

**Name the steps, so that a long trace is easy to read:**

```typescript
await test.step(
  'Add product to cart',
  async () => {
    await page.getByRole('button', { name: 'Add to cart' }).click();
    await expect(page.getByTestId('cart-count')).toHaveText('1');
  },
  { params: { sku: 'A-1' } } // shown in the trace and reports, Playwright 1.63+
);
```

To inspect accessibility trees in the viewer, record them too: `trace: { mode: 'on-first-retry', snapshots: { dom: true, aria: true } }` (Playwright 1.63+).

A trace contains request headers, cookies and typed values. Treat it like a credential.

Reference: [Playwright trace viewer](https://playwright.dev/docs/trace-viewer)
