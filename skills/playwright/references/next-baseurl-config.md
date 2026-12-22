---
title: Configure baseURL for Clean Navigation
impact: MEDIUM
impactDescription: one place to change the target of the whole suite
tags: next, config, baseurl, navigation, environment
---

## Configure baseURL for Clean Navigation

With `use.baseURL`, `page.goto`, `toHaveURL`, `waitForURL`, `page.route` and `request` accept paths. The same tests then run against a local server, a preview deployment or staging.

**Incorrect (hardcoded URLs):**

```typescript
// tests/navigation.spec.ts
test('navigate through pages', async ({ page }) => {
  await page.goto('http://localhost:3000/');
  await page.getByRole('link', { name: 'Products' }).click();
  await expect(page).toHaveURL('http://localhost:3000/products');
});
```

**Correct (baseURL configured):**

```typescript
// playwright.config.ts
const remoteURL = process.env.BASE_URL; // for example a preview deployment

export default defineConfig({
  use: { baseURL: remoteURL ?? 'http://localhost:3000' },
  // Start a server only when the target is local
  webServer: remoteURL
    ? undefined
    : {
        command: 'npm run build && npm run start',
        url: 'http://localhost:3000',
        reuseExistingServer: !process.env.CI,
        timeout: 180_000,
      },
});

// tests/navigation.spec.ts
test('navigate through pages', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Products' }).click();
  await expect(page).toHaveURL('/products');
});
```

```bash
BASE_URL=https://preview.example.com npx playwright test
```

A `baseURL` with a path needs a trailing slash, and test paths without a leading slash: `goto('/users')` against `https://example.com/app/` opens `https://example.com/users`.

**Fixed targets as projects (Playwright 1.66+):** a project can have its own `webServer`, which starts only when that project runs.

```typescript
export default defineConfig({
  projects: [
    {
      name: 'local',
      use: { baseURL: 'http://localhost:3000' },
      webServer: { command: 'npm run start', url: 'http://localhost:3000' },
    },
    { name: 'staging', use: { baseURL: 'https://staging.example.com' }, default: false },
  ],
});
```

Tests that write data must not run against production.

Reference: [baseURL](https://playwright.dev/docs/api/class-testoptions#test-options-base-url) · [Playwright web server](https://playwright.dev/docs/test-webserver)
