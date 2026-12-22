---
title: Use getByLabel for Form Inputs
impact: CRITICAL
impactDescription: finds fields the way users do and fails when a label is missing
tags: loc, getByLabel, forms, accessibility, inputs
---

## Use getByLabel for Form Inputs

Select form fields by their label. The test then breaks only when the label changes or when the field loses its label, which is an accessibility defect. `getByLabel` also matches `aria-label` and `aria-labelledby`.

**Incorrect (selecting by input attributes):**

```typescript
// tests/registration.spec.ts
test('submit registration form', async ({ page }) => {
  await page.goto('/register');

  await page.locator('input[name="email"]').fill('user@example.com');
  await page.locator('input[placeholder="Enter password"]').fill('secret123');
  await page.locator('#confirm-password').fill('secret123');
});
```

**Correct (selecting by label):**

```typescript
// tests/registration.spec.ts
test('submit registration form', async ({ page }) => {
  await page.goto('/register');

  await page.getByLabel('Email').fill('user@example.com');
  // exact: 'Password' alone also matches "Confirm Password"
  await page.getByLabel('Password', { exact: true }).fill('secret123');
  await page.getByLabel('Confirm Password').fill('secret123');

  await page.getByRole('button', { name: 'Register' }).click();
});
```

The text matches case-insensitively and as a substring. When it matches two fields, the action throws a strict mode violation. Use `exact: true`, or scope the locator:

```typescript
await page
  .getByRole('group', { name: 'Billing Information' })
  .getByLabel('Email')
  .fill('billing@example.com');
```

Password inputs have no role, so `getByRole('textbox')` does not find them; `getByLabel` does.

Reference: [Locate by label](https://playwright.dev/docs/locators#locate-by-label)
