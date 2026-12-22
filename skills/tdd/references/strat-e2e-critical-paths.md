---
title: Limit E2E Tests to Critical User Paths
impact: LOW
impactDescription: each end-to-end test needs a browser, a server and data, and can fail for reasons outside your change
tags: strat, e2e, playwright, critical-paths, user-journey
---

## Limit E2E Tests to Critical User Paths

Write end-to-end tests for the journeys that must never break, such as sign-up, login and payment. Test variations and error messages at a lower level.

**Incorrect (a browser test for each setting):**

```typescript
import { test } from '@playwright/test'

test('changes the theme to dark', async () => {})
test('changes the theme to light', async () => {})
test('changes the language to Spanish', async () => {})
test('shows an error for an empty name', async () => {})
```

**Correct (one journey, with the steps of a user):**

```typescript
import { expect, test } from '@playwright/test'

test('a customer can buy a product', async ({ page }) => {
  await page.goto('/products/coffee-mug')
  await page.getByRole('button', { name: 'Add to cart' }).click()
  await page.getByRole('link', { name: 'Checkout' }).click()

  await page.getByLabel('Email').fill('customer@example.com')
  await page.getByRole('button', { name: 'Place order' }).click()

  await expect(page.getByRole('heading', { name: 'Thank you for your order' })).toBeVisible()
})
```

- Several actions in one test are correct here. The sequence is the behavior.
- To choose the journeys, ask what you would check by hand after a deployment.
- For locators, waiting and authentication, see the `playwright` skill.

Reference: [Just Say No to More End-to-End Tests, Google Testing Blog](https://testing.googleblog.com/2015/04/just-say-no-to-more-end-to-end-tests.html), [Playwright best practices](https://playwright.dev/docs/best-practices)
