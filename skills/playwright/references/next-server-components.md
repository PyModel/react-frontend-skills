---
title: Test Async Server Components End-to-End
impact: MEDIUM
impactDescription: runs the component where it runs in production, with its data
tags: next, rsc, server-components, app-router, testing
---

## Test Async Server Components End-to-End

Unit-test tools do not fully support `async` Server Components. Test them in the browser through the page that renders them. A synchronous Server Component without server-only imports can still have a unit test.

**Incorrect (rendering an async Server Component in a unit test):**

```typescript
// UserProfile.test.tsx
import { render } from '@testing-library/react';
import { UserProfile } from './UserProfile'; // async Server Component

test('renders user profile', () => {
  render(<UserProfile userId="123" />); // not supported
});
```

**Correct (E2E test against the running app):**

```typescript
// tests/user-profile.spec.ts
test('shows the user and their posts', async ({ page }) => {
  await page.goto('/user/123');

  await expect(page.getByRole('heading', { name: 'John Doe' })).toBeVisible();
  await expect(page.getByRole('article')).toHaveCount(5);
});
```

**Control the data on the server.** `page.route` intercepts browser requests only. A `fetch` in a Server Component leaves the Next.js process, and the route handler never sees it. Use one of these:
- A test database with known records
- A stub of the external API, with its URL in an environment variable of the test server
- MSW in the Next.js process (see the `msw` skill)

```typescript
// playwright.config.ts
export default defineConfig({
  webServer: [
    { command: 'node tests/stub-api.mjs', url: 'http://localhost:4000/health' },
    {
      command: 'npm run build && npm run start',
      url: 'http://localhost:3000',
      env: { API_URL: 'http://localhost:4000' },
      timeout: 180_000,
    },
  ],
});
```

List the stub first: the build prerenders pages with data from `API_URL`, and Playwright starts a server only when the previous one is ready.

**Suspense fallbacks:** use `instant()` with `baseURL` to stop at the static shell (see [next-app-router-navigation](next-app-router-navigation.md)).

```typescript
import { instant } from '@next/playwright';

test('shows the skeleton, then the stock', async ({ page, baseURL }) => {
  await instant(
    page,
    async () => {
      await page.goto('/products/1');
      await expect(page.getByText('Checking stock...')).toBeVisible();
    },
    { baseURL }
  );
  await expect(page.getByText('12 in stock')).toBeVisible();
});
```

Reference: [Testing Next.js](https://nextjs.org/docs/app/guides/testing) · [Playwright with Next.js](https://nextjs.org/docs/app/guides/testing/playwright)
