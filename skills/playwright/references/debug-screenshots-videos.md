---
title: Capture Screenshots on Failure, Videos Rarely
impact: LOW-MEDIUM
impactDescription: shows the final state of the page next to the error in the report
tags: debug, screenshots, video, failure, artifacts
---

## Capture Screenshots on Failure, Videos Rarely

A screenshot shows the page at the moment of the failure and is cheap to keep. A trace shows everything that a video shows, and also the DOM, network and console. Add video only when people without the trace viewer need to see the run, or for canvas, WebGL and animation problems.

**Incorrect (records everything for every test):**

```typescript
// playwright.config.ts
export default defineConfig({
  use: { screenshot: 'on', video: 'on' },
});
```

**Correct (screenshot on failure, trace on retry):**

```typescript
// playwright.config.ts
export default defineConfig({
  retries: process.env.CI ? 2 : 0, // 'on-first-retry' records nothing without retries
  use: {
    screenshot: 'only-on-failure',
    trace: 'on-first-retry',
  },
});
```

The HTML report embeds the files. Upload the report, not single images (see [debug-ci-reporters](debug-ci-reporters.md)).

**Video for one suite:**

```typescript
// tests/canvas-editor.spec.ts
test.use({ video: 'retain-on-failure' });
```

The size defaults to the viewport scaled down to fit 800×800. For readable text, set `video: { mode: 'retain-on-failure', size: { width: 1280, height: 720 } }`.

**Attach your own evidence:**

```typescript
test('exports the chart', async ({ page }, testInfo) => {
  await page.goto('/chart');
  await testInfo.attach('chart', {
    body: await page.getByTestId('chart').screenshot(),
    contentType: 'image/png',
  });
});
```

These screenshots are for people. To compare the page with a stored image, use `await expect(page).toHaveScreenshot()`. The stored image can be lossless WebP instead of PNG: name it `.webp`, or set `expect: { toHaveScreenshot: { type: 'webp' } }` (Playwright 1.64+).

Reference: [Playwright screenshots](https://playwright.dev/docs/screenshots) · [Videos](https://playwright.dev/docs/videos)
