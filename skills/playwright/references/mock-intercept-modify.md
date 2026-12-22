---
title: Intercept and Modify Real Responses
impact: MEDIUM-HIGH
impactDescription: changes one field and keeps the real shape of the response
tags: mock, intercept, modify, route, api
---

## Intercept and Modify Real Responses

To test an edge case, fetch the real response in the route handler, change the field that matters and return the rest as it is. The mock then cannot drift from the API's shape.

**Incorrect (hand-written response misses fields):**

```typescript
test('handles zero inventory', async ({ page }) => {
  await page.route('/api/product/1', (route) =>
    // The page also reads price and images, and crashes without them
    route.fulfill({ json: { id: 1, name: 'Widget', inventory: 0 } })
  );

  await page.goto('/product/1');
  await expect(page.getByText('Out of Stock')).toBeVisible();
});
```

**Correct (intercept and modify real response):**

```typescript
test('handles zero inventory', async ({ page }) => {
  await page.route('/api/product/1', async (route) => {
    const response = await route.fetch();
    const product = await response.json();

    // `response` supplies the status and headers, `json` replaces the body
    await route.fulfill({ response, json: { ...product, inventory: 0 } });
  });

  await page.goto('/product/1');
  await expect(page.getByText('Out of Stock')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Add to Cart' })).toBeDisabled();
});
```

**Hold a response to test the loading state.** Let the test release it. A fixed delay is slow, and too short on a busy machine.

```typescript
test('shows loading state', async ({ page }) => {
  const { promise: released, resolve: release } = Promise.withResolvers<void>();
  await page.route('/api/reports', async (route) => {
    await released;
    await route.continue();
  });

  await page.goto('/dashboard');
  await expect(page.getByTestId('loading-spinner')).toBeVisible();

  release();
  await expect(page.getByTestId('report-list')).toBeVisible();
  await expect(page.getByTestId('loading-spinner')).toBeHidden();
});
```

Reference: [Modify API responses](https://playwright.dev/docs/mock#modify-api-responses)
