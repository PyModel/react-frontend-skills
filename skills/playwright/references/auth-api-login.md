---
title: Use API Login for Faster Auth Setup
impact: HIGH
impactDescription: one request instead of loading and filling a login page
tags: auth, api, request, login, performance
---

## Use API Login for Faster Auth Setup

When the app has a login endpoint, call it from the setup project. It replaces page loads and form input with one request, and it does not break when the login page changes. Keep one UI test for the login flow itself.

**Incorrect (UI login only to get a cookie):**

```typescript
// auth.setup.ts
setup('authenticate', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('user@example.com');
  await page.getByLabel('Password').fill('password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL('/dashboard');

  await page.context().storageState({ path: 'playwright/.auth/user.json' });
});
```

**Correct (API login, cookie session):**

```typescript
// auth.setup.ts
import { test as setup, expect } from '@playwright/test';

setup('authenticate', async ({ request }) => {
  const response = await request.post('/api/auth/login', {
    data: { email: 'user@example.com', password: process.env.TEST_USER_PASSWORD },
  });
  expect(response.ok()).toBe(true);

  // The request context keeps cookies from Set-Cookie
  await request.storageState({ path: 'playwright/.auth/user.json' });
});
```

The config needs a `setup` project and `use.storageState` (see [auth-storage-state](auth-storage-state.md)).

**When the API returns a token that the app keeps in localStorage:**

```typescript
// auth.setup.ts
import { test as setup, expect } from '@playwright/test';

setup('authenticate', async ({ page }) => {
  const response = await page.request.post<{ token: string }>('/api/auth/login', {
    data: { email: 'user@example.com', password: process.env.TEST_USER_PASSWORD },
  });
  expect(response.ok()).toBe(true);
  const { token } = await response.json();

  await page.goto('/');
  await page.evaluate((value) => localStorage.setItem('authToken', value), token);
  await page.context().storageState({ path: 'playwright/.auth/user.json' });
});
```

`page.request` shares cookies with the page. The `request` fixture has its own cookies: logging in with `request` does not sign in `page`.

**When to still use UI login:**
- The test covers the login flow itself
- A third-party identity provider offers no API or test bypass

Reference: [Playwright authentication](https://playwright.dev/docs/auth#authenticate-with-api-request) · [API testing](https://playwright.dev/docs/api-testing)
