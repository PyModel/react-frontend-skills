---
title: Simulate Network Conditions
impact: MEDIUM
impactDescription: covers offline, failed and slow requests in every browser
tags: mock, network, offline, slow, throttle
---

## Simulate Network Conditions

Test what the user sees when the network fails. `context.setOffline()` and `route.abort()` work in all browsers. Bandwidth throttling is available only through Chromium's DevTools protocol.

**Incorrect (Chromium-only session in a cross-browser suite, and a race for the loading state):**

```typescript
test('shows loading states on slow network', async ({ page }) => {
  // Throws in Firefox and WebKit
  const client = await page.context().newCDPSession(page);
  await client.send('Network.emulateNetworkConditions', {
    offline: false,
    downloadThroughput: 6400,
    uploadThroughput: 2560,
    latency: 500,
  });

  await page.goto('/dashboard');
  await expect(page.getByTestId('loading-skeleton')).toBeVisible();
});
```

**Correct (offline and recovery):**

```typescript
test('shows offline message when disconnected', async ({ page, context }) => {
  await page.goto('/dashboard');

  await context.setOffline(true);
  await page.getByRole('button', { name: 'Refresh' }).click();
  await expect(page.getByText('You are offline')).toBeVisible();

  await context.setOffline(false);
  await page.getByRole('button', { name: 'Retry' }).click();
  await expect(page.getByTestId('data-content')).toBeVisible();
});
```

**One failed request, then success:**

```typescript
test('recovers from network failure', async ({ page }) => {
  // After one match the route is removed and requests reach the server
  await page.route('/api/data', (route) => route.abort('failed'), { times: 1 });

  await page.goto('/dashboard');
  await page.getByRole('button', { name: 'Retry' }).click();
  await expect(page.getByTestId('data-content')).toBeVisible();
});
```

For a loading state, hold the response and release it from the test (see [mock-intercept-modify](mock-intercept-modify.md)). Use throttling only to measure performance, in a Chromium-only project.

Reference: [browserContext.setOffline](https://playwright.dev/docs/api/class-browsercontext#browser-context-set-offline) · [route.abort](https://playwright.dev/docs/api/class-route#route-abort)
