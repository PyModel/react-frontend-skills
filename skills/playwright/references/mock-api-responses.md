---
title: Mock Third-Party and Hard-to-Reach API Responses
impact: MEDIUM-HIGH
impactDescription: gives the page a fixed response for data and errors that the test cannot control
tags: mock, api, route, intercept, deterministic
---

## Mock Third-Party and Hard-to-Reach API Responses

Mock responses that you do not control (third-party APIs) or cannot produce on demand (a 500, an empty result, a rare edge case). Keep the main flows on your real backend with test data; an end-to-end test with every API mocked does not test the integration.

**Incorrect (depends on a third-party service):**

```typescript
// tests/weather.spec.ts
test('displays the forecast', async ({ page }) => {
  await page.goto('/weather');
  // Changes daily, and fails when the provider is down or limits requests
  await expect(page.getByTestId('temperature')).toHaveText('21 °C');
});
```

**Correct (fixed response):**

```typescript
// tests/weather.spec.ts
test('displays the forecast', async ({ page }) => {
  // Register the route before the navigation that sends the request
  await page.route('https://api.weather.example/**', (route) =>
    route.fulfill({ json: { temperature: 21, unit: 'C' } })
  );

  await page.goto('/weather');
  await expect(page.getByTestId('temperature')).toHaveText('21 °C');
});
```

**Error responses:**

```typescript
test('shows error message on API failure', async ({ page }) => {
  await page.route('/api/products', (route) =>
    route.fulfill({ status: 500, json: { error: 'Internal Server Error' } })
  );

  await page.goto('/products');
  await expect(page.getByText('Failed to load products')).toBeVisible();
});
```

**Details:**
- `json` serializes the value and sets the content type
- A pattern that starts with `/` resolves against `baseURL`. It must match the query string too: `/api/products` misses `/api/products?page=1`, `/api/products*` matches it
- The route registered last runs first. Call `route.fallback()` to pass a request to the next handler
- `page.route` sees browser requests only. Requests from Server Components, Server Actions and route handlers leave the Next.js server (see [next-server-components](next-server-components.md))
- Requests that a service worker answers are not intercepted. If the app uses one, for example MSW, set `use: { serviceWorkers: 'block' }`

Reference: [Mock APIs](https://playwright.dev/docs/mock)
