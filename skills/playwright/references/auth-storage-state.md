---
title: Reuse Authentication with Storage State
impact: HIGH
impactDescription: one login for the whole run instead of one per test
tags: auth, storage-state, session, cookies, login
---

## Reuse Authentication with Storage State

Log in once in a setup project, save the browser state to a file, and start every test with it. The login page is then loaded once per run and not once per test.

**Incorrect (login in every test):**

```typescript
// tests/dashboard.spec.ts
test('view user stats', async ({ page }) => {
  // Login repeated in every single test
  await page.goto('/login');
  await page.getByLabel('Email').fill('user@example.com');
  await page.getByLabel('Password').fill('password123');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL('/dashboard');

  await expect(page.getByTestId('stats')).toBeVisible();
});
```

**Correct (storage state reuse):**

```typescript
// tests/auth.setup.ts
import { test as setup } from '@playwright/test';

setup('authenticate', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('user@example.com');
  await page.getByLabel('Password').fill(process.env.TEST_USER_PASSWORD!);
  await page.getByRole('button', { name: 'Sign in' }).click();
  // Wait until the redirects are done and the cookies are set
  await page.waitForURL('/dashboard');

  await page.context().storageState({ path: 'playwright/.auth/user.json' });
});

// playwright.config.ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  projects: [
    { name: 'setup', testMatch: /.*\.setup\.ts/ },
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        storageState: 'playwright/.auth/user.json',
      },
      dependencies: ['setup'], // runs first
    },
  ],
});

// tests/dashboard.spec.ts
test('view user stats', async ({ page }) => {
  // Already logged in
  await page.goto('/dashboard');
  await expect(page.getByTestId('stats')).toBeVisible();
});
```

**Never commit the state files.** They contain cookies and tokens that work outside the tests:

```gitignore
playwright/.auth/
```

**Choose the variant:**
- The app has a login endpoint: [auth-api-login](auth-api-login.md)
- Several roles: [auth-multiple-roles](auth-multiple-roles.md)
- Tests change account data in parallel: [auth-parallel-workers](auth-parallel-workers.md)
- The token is in sessionStorage or IndexedDB: [auth-session-storage](auth-session-storage.md)

Reference: [Playwright authentication](https://playwright.dev/docs/auth)
