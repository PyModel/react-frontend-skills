---
title: Avoid Hard Waits
impact: HIGH
impactDescription: a fixed sleep is too long on a fast run and too short on a slow one
tags: wait, timeout, waitForTimeout, anti-pattern, timing, clock
---

## Avoid Hard Waits

`waitForTimeout` pauses for a fixed time whatever the page does. Assert the state that you wait for; the assertion continues as soon as it is true.

**Incorrect (hard waits):**

```typescript
// tests/dashboard.spec.ts
test('loads dashboard data', async ({ page }) => {
  await page.goto('/dashboard');

  await page.waitForTimeout(3000);
  await expect(page.getByTestId('stats-panel')).toBeVisible();

  await page.getByRole('button', { name: 'Refresh' }).click();
  await page.waitForTimeout(2000);
  await expect(page.getByText('Updated')).toBeVisible();
});
```

**Correct (wait for the state):**

```typescript
// tests/dashboard.spec.ts
test('loads dashboard data', async ({ page }) => {
  await page.goto('/dashboard');
  await expect(page.getByTestId('stats-panel')).toBeVisible();

  await page.getByRole('button', { name: 'Refresh' }).click();
  await expect(page.getByText('Updated')).toBeVisible();
});
```

**When the page shows nothing to wait for:** start the wait before the action. If it starts after the click, a fast response is already gone and the wait times out.

```typescript
const saved = page.waitForResponse('/api/preferences');
await page.getByRole('switch', { name: 'Compact view' }).click();
await saved;

// Any condition, retried until it passes
await expect.poll(async () => (await page.request.get('/api/jobs/1')).status()).toBe(200);
```

**When the app itself uses time** (debounce, countdown, session expiry): control the clock.

```typescript
test('search debounces input', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-01-01T08:00:00') });
  await page.goto('/search');
  await page.clock.pauseAt(new Date('2026-01-01T09:00:00'));

  await page.getByLabel('Search').fill('test');
  await page.clock.runFor(299);
  await expect(page.getByTestId('search-results')).toBeHidden();

  await page.clock.runFor(1); // 300 ms debounce
  await expect(page.getByTestId('search-results')).toBeVisible();
});
```

After `install()` alone, time still runs. `pauseAt()` stops it.

Reference: [page.waitForTimeout](https://playwright.dev/docs/api/class-page#page-wait-for-timeout) · [Playwright clock](https://playwright.dev/docs/clock)
