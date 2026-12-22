---
title: Use Fixtures for Shared Setup
impact: HIGH
impactDescription: setup and teardown in one place, run only for the tests that ask for it
tags: arch, fixtures, setup, reusable, dependency-injection
---

## Use Fixtures for Shared Setup

A fixture keeps setup and teardown together and hands the result to the test. Playwright runs it only for tests that name it, and always runs its teardown. Prefer it to copied setup code and to `beforeEach` / `afterEach` pairs.

**Incorrect (duplicated setup in each test):**

```typescript
// tests/admin.spec.ts
test('admin can view users', async ({ page }) => {
  // Setup duplicated in every admin test
  await page.goto('/login');
  await page.getByLabel('Email').fill('admin@example.com');
  await page.getByLabel('Password').fill('adminpass');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL('/admin/dashboard');

  await page.goto('/admin/users');
  await expect(page.getByRole('table')).toBeVisible();
});
```

**Correct (custom fixture):**

```typescript
// tests/fixtures.ts
import { test as base, type Page } from '@playwright/test';

export const test = base.extend<{ adminPage: Page }>({
  adminPage: async ({ browser }, use) => {
    // State saved once by a setup project, see auth-storage-state
    const context = await browser.newContext({ storageState: 'playwright/.auth/admin.json' });
    await use(await context.newPage());
    await context.close();
  },
});

export { expect } from '@playwright/test';

// tests/admin.spec.ts imports `test` and `expect` from './fixtures'

test('admin can view users', async ({ adminPage }) => {
  await adminPage.goto('/admin/users');
  await expect(adminPage.getByRole('table')).toBeVisible();
});

test('a user sees what the admin publishes', async ({ adminPage, page }) => {
  // Two signed-in roles in one test
});
```

**Options:**
- `{ scope: 'worker' }`: set up once per worker process, for expensive resources
- `{ auto: true }`: run for every test without naming it, for example to attach logs
- A fixture can use other fixtures; name them in its first argument

Reference: [Playwright fixtures](https://playwright.dev/docs/test-fixtures)
