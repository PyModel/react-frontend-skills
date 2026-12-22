---
title: Use Worker-Scoped Auth for Parallel Tests
impact: MEDIUM-HIGH
impactDescription: keeps parallel tests from changing the same account
tags: auth, parallel, workers, fixtures, isolation
---

## Use Worker-Scoped Auth for Parallel Tests

One shared account is fine while tests only read. When tests change server-side state such as a profile or a cart, give each parallel worker its own account with a worker-scoped fixture.

**Incorrect (all workers edit the same account):**

```typescript
// playwright.config.ts
export default defineConfig({
  fullyParallel: true,
  use: {
    storageState: 'playwright/.auth/user.json', // Same account for all workers
  },
});
```

**Correct (one account per worker):**

```typescript
// tests/fixtures.ts
import { test as base, expect } from '@playwright/test';
import path from 'node:path';

export { expect };

export const test = base.extend<{}, { workerStorageState: string }>({
  // All tests in this worker use the worker's state
  storageState: ({ workerStorageState }, use) => use(workerStorageState),

  workerStorageState: [
    async ({ browser }, use, workerInfo) => {
      const id = workerInfo.parallelIndex; // 0 to workers - 1, reused after a restart
      const file = path.join(workerInfo.project.outputDir, `.auth/${id}.json`);

      // This runs before the `use` options apply to new pages, so pass baseURL. Set
      // use.baseURL in the config: webServer.port alone leaves it undefined here. Never start signed in
      const page = await browser.newPage({ baseURL: workerInfo.project.use.baseURL, storageState: undefined });
      const response = await page.request.post('/api/auth/login', {
        data: { email: `worker${id}@example.com`, password: process.env.TEST_PASSWORD },
      });
      expect(response.ok()).toBe(true);
      await page.context().storageState({ path: file });
      await page.close();

      await use(file);
    },
    { scope: 'worker' },
  ],
});

// tests/profile.spec.ts imports `test` and `expect` from './fixtures'

test('user can update profile', async ({ page }) => {
  await page.goto('/profile');
  await page.getByLabel('Bio').fill('Updated bio');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('Profile updated')).toBeVisible();
});
```

Create at least as many accounts as there are workers, in a setup project or in the fixture. With sharding, add the shard number to the account name; `parallelIndex` starts at 0 on every machine.

Tests must import `test` from this file. With the original `test` they use the config's state.

Reference: [One account per parallel worker](https://playwright.dev/docs/auth#moderate-one-account-per-parallel-worker)
