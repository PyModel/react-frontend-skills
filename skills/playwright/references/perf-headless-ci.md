---
title: Keep Headless Mode as the Default
impact: MEDIUM
impactDescription: no display server on CI, no focus stealing locally, and a smaller browser download
tags: perf, headless, ci, performance, configuration
---

## Keep Headless Mode as the Default

Playwright runs headless by default, locally and on CI. Do not switch modes in the config: a suite that runs headed locally and headless on CI can behave differently in the two places. Ask for a visible browser on the command line.

**Incorrect (headed by config):**

```typescript
// playwright.config.ts
export default defineConfig({
  use: {
    headless: !!process.env.CI, // every local run opens windows
  },
});
```

**Correct (default mode, headed on request):**

```typescript
// playwright.config.ts
export default defineConfig({
  use: { baseURL: 'http://localhost:3000' },
});
```

```bash
npx playwright test --headed  # watch the browser
npx playwright test --ui      # UI mode: time travel, watch, locator picker
npx playwright test --debug   # step through with the Inspector
```

**On CI, install only what headless needs:**

```yaml
- run: npx playwright install --with-deps --only-shell chromium
- run: npx playwright test --project=chromium
```

`--only-shell` skips the full Chromium build. Leave it out if a project sets `channel` (`'chromium'` is the new headless mode, which is the real browser) or runs headed. Headed runs on Linux CI also need a display: `xvfb-run npx playwright test --headed`.

Reference: [Chromium headless shell](https://playwright.dev/docs/browsers#chromium-headless-shell) · [Running headed on CI](https://playwright.dev/docs/ci#running-headed)
