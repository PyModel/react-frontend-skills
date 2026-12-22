---
title: Test Against Production Builds
impact: CRITICAL
impactDescription: catches failures that exist only in the build you ship
tags: arch, production, build, next-start, configuration
---

## Test Against Production Builds

Run CI and release suites against a production build. A development server compiles on demand, adds error overlays, renders pages per request and does not prefetch, so it neither fails nor passes for the same reasons as production.

**Incorrect (CI tests the dev server):**

```typescript
// playwright.config.ts
export default defineConfig({
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
  },
});
```

**Correct (testing production build):**

```typescript
// playwright.config.ts
export default defineConfig({
  use: { baseURL: 'http://localhost:3000' },
  webServer: {
    command: 'npm run build && npm run start',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 180_000, // The default is 60 s, and this includes the build
  },
});
```

If CI builds in an earlier step, use `command: 'npm run start'` and do not build twice. With `output: 'standalone'`, copy `public` and `.next/static` into the standalone folder and start `node .next/standalone/server.js` instead of `next start`. Without the copy, the page has no CSS or JavaScript.

A dev-server run is fine for quick local feedback. It does not replace the production run in CI.

Reference: [Next.js testing with Playwright](https://nextjs.org/docs/app/guides/testing/playwright) · [Playwright web server](https://playwright.dev/docs/test-webserver)
