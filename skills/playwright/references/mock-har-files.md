---
title: Use HAR Files for Complex Mock Scenarios
impact: MEDIUM
impactDescription: replays many recorded responses with one call
tags: mock, har, recording, replay, api
---

## Use HAR Files for Complex Mock Scenarios

For a page with many API calls, record the real responses once in a HAR file and replay them.

**Incorrect (manually mocking many endpoints):**

```typescript
test('complex dashboard', async ({ page }) => {
  await page.route('/api/user', (route) => route.fulfill({ json: { name: 'Ada' } }));
  await page.route('/api/stats', (route) => route.fulfill({ json: { visits: 42 } }));
  await page.route('/api/notifications', (route) => route.fulfill({ json: [] }));
  // ... 10 more endpoints, each with a hand-written shape

  await page.goto('/dashboard');
});
```

**Correct (one call to record and replay):**

```typescript
test('complex dashboard', async ({ page }) => {
  await page.routeFromHAR('tests/fixtures/dashboard.har', {
    url: '**/api/**',
    update: process.env.UPDATE_HAR === '1',
  });

  await page.goto('/dashboard');
  await expect(page.getByTestId('activity-feed')).toBeVisible();
});
```

```bash
UPDATE_HAR=1 npx playwright test dashboard.spec.ts  # record from the real API
npx playwright test dashboard.spec.ts               # replay
```

With `update: true` the requests go to the real API, and the file is written when the context closes. `--update-snapshots` has no effect on HAR files.

**Mix with other mocks:**

```typescript
test('dashboard without notifications', async ({ page }) => {
  await page.routeFromHAR('tests/fixtures/dashboard.har', {
    url: '**/api/**',
    notFound: 'fallback', // the default 'abort' fails requests that are not in the file
  });

  // Registered later, so it wins over the HAR file
  await page.route('/api/notifications', (route) => route.fulfill({ json: [] }));

  await page.goto('/dashboard');
});
```

Replay matches the URL and method exactly, and POST bodies too. A timestamp or a random id in the request needs its own route.

**Remove secrets before you commit the file.** A HAR file contains cookies, `Authorization` headers and response bodies.

Reference: [Mocking with HAR files](https://playwright.dev/docs/mock#mocking-with-har-files)
