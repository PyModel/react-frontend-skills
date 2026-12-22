---
title: Wait for Observable Readiness, Not Network Idle
impact: HIGH
impactDescription: a quiet network does not mean a ready page, and some pages never go quiet
tags: wait, networkidle, assertions, readiness, navigation
---

## Wait for Observable Readiness, Not Network Idle

Playwright's API reference marks `waitUntil: 'networkidle'` as discouraged for tests. It waits for 500 ms without a request, not for a ready UI: the page can still render, hydrate or start its next request. A long poll, or polling more often than every 500 ms, keeps it waiting until the timeout. Navigate normally, then assert the state the user needs.

**Incorrect (global network heuristic):**

```typescript
test('shows analytics', async ({ page }) => {
  await page.goto('/analytics', { waitUntil: 'networkidle' })
  await expect(page.getByTestId('revenue-chart')).toBeVisible()
})
```

**Correct (web-first UI contract):**

```typescript
test('shows analytics', async ({ page }) => {
  await page.goto('/analytics')

  await expect(page.getByRole('heading', { name: 'Analytics' })).toBeVisible()
  await expect(page.getByTestId('revenue-chart')).toBeVisible()
  await expect(page.getByTestId('users-chart')).toBeVisible()
})
```

If the response itself is the contract, start a targeted wait before the action that triggers it:

```typescript
test('refreshes dashboard data', async ({ page }) => {
  await page.goto('/dashboard')

  const responsePromise = page.waitForResponse((response) =>
    response.url().endsWith('/api/dashboard-data') && response.ok()
  )

  await page.getByRole('button', { name: 'Refresh' }).click()
  await responsePromise
  await expect(page.getByTestId('dashboard-content')).toContainText('Updated')
})
```

**Incorrect (a fixed sleep instead of `networkidle` is still a guess):**

```typescript
await page.goto('/analytics')
await page.waitForTimeout(2_000)
```

For pages with polling or a WebSocket, assert the user-visible state directly:

```typescript
await page.goto('/chat')
await expect(page.getByTestId('chat-messages')).toBeVisible()
```

Use `waitUntil: 'domcontentloaded'`, `'load'`, or `'commit'` only when that browser event is itself relevant. Prefer locators and web-first assertions for application readiness.

Reference: [Playwright page.goto waitUntil](https://playwright.dev/docs/api/class-page#page-goto-option-wait-until)
