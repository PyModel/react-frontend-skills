---
title: Use Role-Based Selectors Over CSS
impact: CRITICAL
impactDescription: survives markup and style changes, and tests what assistive technology sees
tags: loc, getByRole, accessibility, selectors, aria
---

## Use Role-Based Selectors Over CSS

`getByRole` finds an element by its role and accessible name, as users and assistive technology do. It is the first choice for buttons, links, headings, checkboxes and dialogs. CSS selectors depend on classes and nesting that change without any visible effect.

**Incorrect (brittle CSS selectors):**

```typescript
// tests/navigation.spec.ts
test('navigate to about page', async ({ page }) => {
  await page.goto('/');
  // Breaks when the class name or the nesting changes
  await page.locator('ul > li:nth-child(2) > a.nav-link').click();
});
```

**Correct (role and accessible name):**

```typescript
// tests/navigation.spec.ts
test('navigate to about page', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('navigation').getByRole('link', { name: 'About' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'About' })).toBeVisible();
});
```

**Roles by element:**

| Element | Locator |
|---------|---------|
| `<button>` | `getByRole('button', { name: 'Save' })` |
| `<a href>` | `getByRole('link', { name: 'Home' })` |
| `<h1>` | `getByRole('heading', { name: 'Welcome', level: 1 })` |
| `<input>`, `<input type="email">`, `<textarea>` | `getByRole('textbox', { name: 'Bio' })` |
| `<input type="search">` | `getByRole('searchbox', { name: 'Search' })` |
| `<input type="checkbox">` | `getByRole('checkbox', { name: 'Remember me' })` |
| `<select>` | `getByRole('combobox', { name: 'Country' })` |
| `<dialog>` | `getByRole('dialog', { name: 'Confirm' })` |

`name` matches case-insensitively and as a substring; add `exact: true` to match the whole name. The locator ignores hidden elements. An element that no role locator finds, such as a clickable `<div>`, usually needs better markup, not a CSS selector.

Reference: [Locate by role](https://playwright.dev/docs/locators#locate-by-role)
