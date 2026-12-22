---
title: Use Separate Storage States for Different Roles
impact: HIGH
impactDescription: tests each role without logging out and in again
tags: auth, roles, storage-state, admin, user
---

## Use Separate Storage States for Different Roles

Save one storage state per role in the setup project, and select it with `storageState`. Tests never switch accounts in the UI.

**Incorrect (logout and login inside the test):**

```typescript
// tests/admin.spec.ts
test('admin can delete users', async ({ page }) => {
  await page.goto('/logout');
  await page.goto('/login');
  await page.getByLabel('Email').fill('admin@example.com');
  await page.getByLabel('Password').fill('adminpass');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await page.goto('/admin/users');
  await expect(page.getByRole('button', { name: 'Delete' }).first()).toBeVisible();
});
```

**Correct (one state per role):**

```typescript
// auth.setup.ts
import { test as setup, expect } from '@playwright/test';

for (const role of ['user', 'admin']) {
  setup(`authenticate as ${role}`, async ({ request }) => {
    const response = await request.post('/api/auth/login', {
      data: { email: `${role}@example.com`, password: process.env.TEST_PASSWORD },
    });
    expect(response.ok()).toBe(true);
    await request.storageState({ path: `playwright/.auth/${role}.json` });
  });
}
```

```typescript
// tests/admin/users.spec.ts
import { test, expect } from '@playwright/test';

test.use({ storageState: 'playwright/.auth/admin.json' });

test('admin can delete users', async ({ page }) => {
  await page.goto('/admin/users');
  await expect(page.getByRole('button', { name: 'Delete' }).first()).toBeVisible();
});
```

```typescript
// tests/guest/login.spec.ts
import { test, expect } from '@playwright/test';

// Clears the state that the project sets
test.use({ storageState: { cookies: [], origins: [] } });

test('redirects to login when not authenticated', async ({ page }) => {
  await page.goto('/dashboard');
  await expect(page).toHaveURL('/login');
});
```

If a whole directory belongs to one role, set `testDir` and `use.storageState` on a project instead.

**Two roles in one test:** open a second context, or make a fixture for it (see [arch-fixtures](arch-fixtures.md)).

```typescript
test('the user sees what the admin publishes', async ({ browser }) => {
  const admin = await browser.newContext({ storageState: 'playwright/.auth/admin.json' });
  const user = await browser.newContext({ storageState: 'playwright/.auth/user.json' });
  const adminPage = await admin.newPage();
  const userPage = await user.newPage();
  // ...
  await admin.close();
  await user.close();
});
```

Reference: [Multiple signed in roles](https://playwright.dev/docs/auth#multiple-signed-in-roles)
