---
title: Select Browsers Strategically
impact: MEDIUM
impactDescription: one browser for quick feedback, the supported matrix before release
tags: perf, browsers, cross-browser, projects, configuration
---

## Select Browsers Strategically

Every browser project repeats the whole suite. Run one browser on each pull request and the full matrix on the default branch or nightly.

**Incorrect (all browsers on every run):**

```typescript
// playwright.config.ts
export default defineConfig({
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'mobile-safari', use: { ...devices['iPhone 15'] } },
  ],
});
```

**Correct (extra projects are configured but off by default, Playwright 1.64+):**

```typescript
// playwright.config.ts
export default defineConfig({
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] }, default: false },
    { name: 'webkit', use: { ...devices['Desktop Safari'] }, default: false },
  ],
});
```

```bash
npx playwright test                    # chromium only
npx playwright test --project=firefox  # one more browser
npx playwright test --project="*"      # every project
```

```yaml
# .github/workflows/e2e.yml
on:
  pull_request:
  push:
    branches: [main]
jobs:
  e2e:
    runs-on: ubuntu-latest
    env:
      PROJECT: ${{ github.event_name == 'pull_request' && 'chromium' || '*' }}
      BROWSERS: ${{ github.event_name == 'pull_request' && 'chromium' || '' }}
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npx playwright install --with-deps $BROWSERS
      - run: npx playwright test --project="$PROJECT"
```

Take the matrix from the browsers that the product supports. A Chromium run does not prove that Safari works: run WebKit before each release at the latest.

Reference: [Playwright projects](https://playwright.dev/docs/test-projects) · [Browsers](https://playwright.dev/docs/browsers)
