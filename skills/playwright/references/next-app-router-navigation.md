---
title: Test App Router Navigation Patterns
impact: MEDIUM
impactDescription: proves that layouts keep their state and loading UI appears at once
tags: next, app-router, navigation, routing, layouts, instant
---

## Test App Router Navigation Patterns

A `<Link>` navigation keeps the shared layout mounted and shows the loading UI while the server works. A URL assertion alone also passes when the link causes a full page reload.

**Incorrect (checks the URL only):**

```typescript
// tests/navigation.spec.ts
test('navigation works', async ({ page }) => {
  await page.goto('/dashboard');
  await page.getByRole('link', { name: 'Settings' }).click();
  await expect(page).toHaveURL('/dashboard/settings');
});
```

**Correct (layout state survives the navigation):**

```typescript
// tests/navigation.spec.ts
test('soft navigation preserves layout state', async ({ page }) => {
  await page.goto('/dashboard');
  await page.getByRole('button', { name: 'Collapse sidebar' }).click();

  await page.getByRole('link', { name: 'Settings' }).click();
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
  await expect(page).toHaveURL('/dashboard/settings');

  // A full reload would expand it again
  await expect(page.getByRole('button', { name: 'Expand sidebar' })).toBeVisible();
});
```

**Loading UI:** `page.route` cannot delay it, because the server fetches the data. With Cache Components, use the experimental `instant()` helper from `@next/playwright`: server data is held back until the callback ends.

```typescript
import { test, expect } from '@playwright/test';
import { instant } from '@next/playwright';

test('product page shows its shell at once', async ({ page }) => {
  await page.goto('/products');

  await instant(page, async () => {
    await page.getByRole('link', { name: 'Widget' }).click();
    await page.waitForURL('/products/widget');
    await expect(page.getByText('Checking stock...')).toBeVisible();
  });

  await expect(page.getByText('12 in stock')).toBeVisible();
});
```

`instant()` works in `next dev`. For a production build, set `experimental.exposeTestingApiInProductionBuild` on the test server only.

Reference: [Testing instant navigations](https://nextjs.org/docs/app/guides/testing/playwright#testing-instant-navigations) · [Linking and navigating](https://nextjs.org/docs/app/getting-started/linking-and-navigating)
