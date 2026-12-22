---
title: Use Fresh Browser Context for Each Test
impact: CRITICAL
impactDescription: keeps cookies, storage and open pages of one test out of the next
tags: arch, isolation, context, browser, fixtures
---

## Use Fresh Browser Context for Each Test

The `page` and `context` fixtures give every test a new browser context: no cookies, storage or cache from another test. A page that you open yourself in `beforeAll` is shared, so the result depends on the order of the tests.

**Incorrect (shared page between tests):**

```typescript
// tests/checkout.spec.ts
import { expect, test, type Page } from '@playwright/test';

let page: Page;

test.beforeAll(async ({ browser }) => {
  page = await browser.newPage(); // one page for every test
});

test('add to cart', async () => {
  await page.goto('/product/1');
  await page.getByRole('button', { name: 'Add to Cart' }).click();
  // Cart state persists to next test!
});

test('checkout empty cart', async () => {
  await page.goto('/checkout');
  // Fails because cart has items from previous test
  await expect(page.getByText('Your cart is empty')).toBeVisible();
});
```

**Correct (isolated context per test):**

```typescript
// tests/checkout.spec.ts
import { expect, test } from '@playwright/test';

test('add to cart', async ({ page }) => {
  await page.goto('/product/1');
  await page.getByRole('button', { name: 'Add to Cart' }).click();
  await expect(page.getByTestId('cart-count')).toHaveText('1');
});

test('checkout empty cart', async ({ page }) => {
  // Fresh context - no cart items from previous test
  await page.goto('/checkout');
  await expect(page.getByText('Your cart is empty')).toBeVisible();
});
```

A new context isolates the browser only. Data on the server needs cleanup (see [arch-cleanup-state](arch-cleanup-state.md)).

Never disable browser web security to make a test pass. Fix the origin or CORS setup, or mock the cross-origin call with `page.route`.

Reference: [Playwright test isolation](https://playwright.dev/docs/browser-contexts)
