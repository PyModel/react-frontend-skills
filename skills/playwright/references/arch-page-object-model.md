---
title: Use Page Object Model for Complex Pages
impact: MEDIUM
impactDescription: one place to change when a page changes
tags: arch, pom, page-object, abstraction, maintenance
---

## Use Page Object Model for Complex Pages

When several tests drive the same page, put its locators and actions in one class. A UI change then needs one edit. For a page that one test uses, plain locators in the test are easier to read.

**Incorrect (selectors scattered across tests):**

```typescript
// tests/login.spec.ts
test('successful login', async ({ page }) => {
  await page.goto('/login');
  await page.locator('input[name="email"]').fill('user@example.com');
  await page.locator('input[name="password"]').fill('password123');
  await page.locator('button[type="submit"]').click();
  await expect(page.locator('.dashboard-header')).toBeVisible();
});

// tests/logout.spec.ts
test('logout from dashboard', async ({ page }) => {
  // Same selectors duplicated: if one changes, both files need updates
  await page.goto('/login');
  await page.locator('input[name="email"]').fill('user@example.com');
  await page.locator('input[name="password"]').fill('password123');
  await page.locator('button[type="submit"]').click();
});
```

**Correct (Page Object Model):**

```typescript
// pages/LoginPage.ts
import type { Locator, Page } from '@playwright/test';

export class LoginPage {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;

  constructor(private readonly page: Page) {
    this.emailInput = page.getByLabel('Email');
    this.passwordInput = page.getByLabel('Password');
    this.submitButton = page.getByRole('button', { name: 'Sign in' });
  }

  async goto() {
    await this.page.goto('/login');
  }

  async login(email: string, password: string) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }
}

// tests/login.spec.ts
test('successful login', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login('user@example.com', 'password123');
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
});
```

Assign locators in the constructor. A field initializer such as `readonly submit = this.page.getByRole('button')` runs before the `page` parameter property is set and throws (Playwright 1.65+ with `useDefineForClassFields`, the default without a `target` or with ES2022 and later).

Keep assertions in the tests, so that a page object describes the page and not one scenario.

Reference: [Playwright page object models](https://playwright.dev/docs/pom)
