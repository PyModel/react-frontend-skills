---
title: Use Soft Assertions for Independent Checks
impact: MEDIUM
impactDescription: one run reports every wrong field instead of only the first
tags: wait, soft-assertions, expect, debugging, multiple-checks
---

## Use Soft Assertions for Independent Checks

`expect.soft` records a failure and continues. The test still fails at the end, with all errors. Use it for several independent checks of one state. Use a normal `expect` for anything that the next step depends on.

**Incorrect (the first wrong field hides the others):**

```typescript
// tests/profile.spec.ts
test('profile page displays all user info', async ({ page }) => {
  await page.goto('/profile');

  await expect(page.getByTestId('username')).toHaveText('johndoe');
  await expect(page.getByTestId('email')).toHaveText('john@example.com');
  await expect(page.getByTestId('bio')).toContainText('Developer');
});
```

**Correct (hard precondition, soft details):**

```typescript
// tests/profile.spec.ts
test('profile page displays all user info', async ({ page }) => {
  await page.goto('/profile');

  // If the page did not load, the checks below say nothing useful
  await expect(page.getByRole('heading', { name: 'Profile' })).toBeVisible();

  await expect.soft(page.getByTestId('username')).toHaveText('johndoe');
  await expect.soft(page.getByTestId('email')).toHaveText('john@example.com');
  await expect.soft(page.getByTestId('bio')).toContainText('Developer');
});
```

Every failing soft assertion waits for its full timeout. Ten of them on a broken page take 50 s with the default 5 s, which is longer than the test timeout.

To stop before the next step when a soft check failed:

```typescript
expect(test.info().errors).toHaveLength(0);
```

Reference: [Soft assertions](https://playwright.dev/docs/test-assertions#soft-assertions)
