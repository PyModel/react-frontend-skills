---
title: Avoid XPath Selectors
impact: HIGH
impactDescription: DOM-structure selectors are brittle and do not pierce shadow roots
tags: loc, xpath, selectors, anti-pattern
---

## Avoid XPath Selectors

XPath encodes the DOM structure, so it breaks when the markup changes although the user sees no difference. It also does not enter a shadow root from the page; the other Playwright locators do. Use role, label, text and test-id locators, and filter them.

**Incorrect (XPath selectors):**

```typescript
// tests/table.spec.ts
test('edit user in table', async ({ page }) => {
  await page.goto('/admin/users');

  // Breaks if a column or wrapper is added
  await page.locator('//div[@class="container"]/div[2]/table/tbody/tr[3]/td[4]/button').click();

  // Hard to read and maintain
  await page.locator('//button[ancestor::tr[descendant::td[text()="john@example.com"]]]').click();
});
```

**Correct (locate the row by its content, then the button in it):**

```typescript
// tests/table.spec.ts
test('edit user in table', async ({ page }) => {
  await page.goto('/admin/users');

  await page
    .getByRole('row')
    .filter({ hasText: 'john@example.com' })
    .getByRole('button', { name: 'Edit' })
    .click();
});
```

A long CSS path (`main > div:nth-child(2) > button`) has the same problem.

Reference: [Playwright locators](https://playwright.dev/docs/locators#locate-by-css-or-xpath)
