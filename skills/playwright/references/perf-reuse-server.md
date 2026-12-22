---
title: Reuse a Matching Local Server When Safe
impact: MEDIUM
impactDescription: skips the build and server start on repeated local runs
tags: perf, webserver, configuration, development, startup
---

## Reuse a Matching Local Server When Safe

`reuseExistingServer` uses a server that already answers at `url`. It checks only that something responds, not which build or revision it is. Reuse locally, where you control that process. On CI, let an occupied port fail the run.

**Incorrect (never reuse):**

```typescript
// playwright.config.ts
export default defineConfig({
  webServer: {
    command: 'npm run build && npm run start',
    url: 'http://localhost:3000',
    // The default. Builds on every run, and throws
    // "http://localhost:3000 is already used" when your server is up
    reuseExistingServer: false,
  },
});
```

**Correct (reuse locally, fresh in CI):**

```typescript
// playwright.config.ts
export default defineConfig({
  webServer: {
    command: 'npm run build && npm run start',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 180_000, // The default of 60 s includes the build
  },
});
```

**Local workflow:**

```bash
# Terminal 1: same mode as the suite. Build again after a code change
npm run build && npm run start

# Terminal 2: runs start at once
npx playwright test
npx playwright test --ui
```

If `next dev` is still running on that port, the suite tests the development server without a warning. Use a different port for the test server when you work on the app at the same time.

**Several servers:** pass an array. They start in order, each when the previous one is ready.

```typescript
export default defineConfig({
  webServer: [
    { command: 'npm run start:api', url: 'http://localhost:4000/health', reuseExistingServer: !process.env.CI },
    { command: 'npm run start:web', url: 'http://localhost:3000', reuseExistingServer: !process.env.CI },
  ],
});
```

Reference: [Playwright web server](https://playwright.dev/docs/test-webserver)
