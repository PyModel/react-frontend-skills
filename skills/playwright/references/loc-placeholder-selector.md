---
title: Use getByPlaceholder Sparingly
impact: MEDIUM
impactDescription: fallback for inputs that have no label
tags: loc, getByPlaceholder, forms, accessibility, inputs
---

## Use getByPlaceholder Sparingly

A placeholder is example text. It disappears when the user types, and copy changes often touch it. If an input has only a placeholder, add a label to it and use `getByLabel`. Use `getByPlaceholder` for markup that you cannot change.

**Incorrect (depends on example text):**

```typescript
// tests/search.spec.ts
test('search for products', async ({ page }) => {
  await page.goto('/');
  await page.getByPlaceholder('Search for anything...').fill('shoes');
});
```

**Correct (label the input, then use the label):**

```tsx
// components/SearchInput.tsx
export function SearchInput() {
  return <input type="search" aria-label="Search products" placeholder="e.g., shoes, bags" />;
}
```

```typescript
// tests/search.spec.ts
test('search for products', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Search products').fill('shoes');
  await page.getByLabel('Search products').press('Enter');
});
```

Reference: [Locate by placeholder](https://playwright.dev/docs/locators#locate-by-placeholder)
