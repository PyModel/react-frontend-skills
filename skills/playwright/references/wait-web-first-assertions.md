---
title: Use Web-First Assertions
impact: HIGH
impactDescription: assertions on a locator retry; assertions on a value check once
tags: wait, assertions, auto-retry, expect, web-first
---

## Use Web-First Assertions

`await expect(locator)` retries until the condition is true or the timeout ends. `expect(await locator.isVisible())` reads the page once and compares a value that is already old.

**Incorrect (checks once):**

```typescript
// tests/settings.spec.ts
test('shows success message after save', async ({ page }) => {
  await page.goto('/settings');
  await page.getByLabel('Name').fill('John Doe');
  await page.getByRole('button', { name: 'Save' }).click();

  // Fails if the message is not there yet
  expect(await page.getByText('Settings saved').isVisible()).toBe(true);

  // Reads the text before it changes
  expect(await page.getByRole('status').textContent()).toBe('Success');
});
```

**Correct (web-first assertions):**

```typescript
// tests/settings.spec.ts
test('shows success message after save', async ({ page }) => {
  await page.goto('/settings');
  await page.getByLabel('Name').fill('John Doe');
  await page.getByRole('button', { name: 'Save' }).click();

  await expect(page.getByText('Settings saved')).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('Success');
});
```

**Replace the one-time read:**

| One-time read | Web-first assertion |
|---------------|---------------------|
| `isVisible()`, `isHidden()` | `toBeVisible()`, `toBeHidden()` |
| `isEnabled()`, `isChecked()` | `toBeEnabled()`, `toBeChecked()` |
| `textContent()`, `innerText()` | `toHaveText()`, `toContainText()` |
| `inputValue()` | `toHaveValue()` |
| `getAttribute('href')` | `toHaveAttribute('href', '/home')` |
| `count()` | `toHaveCount()` |
| `page.url()`, `page.title()` | `expect(page).toHaveURL()`, `expect(page).toHaveTitle()` |

Without `await` before `expect(locator)`, the check runs beside the next steps: it can pass on a later state, or fail with "Test ended". Turn on the `@typescript-eslint/no-floating-promises` lint rule.

For a value that is not in the page, retry the read itself:

```typescript
await expect.poll(() => getOrderStatus(orderId)).toBe('paid');
```

Reference: [Playwright assertions](https://playwright.dev/docs/test-assertions) · [Best practices](https://playwright.dev/docs/best-practices#use-web-first-assertions)
