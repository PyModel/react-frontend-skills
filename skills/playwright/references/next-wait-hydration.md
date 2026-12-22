---
title: Wait for Hydration Before Interacting
impact: MEDIUM
impactDescription: prevents clicks that do nothing because React has not attached its handlers
tags: next, hydration, ssr, client, interaction
---

## Wait for Hydration Before Interacting

Next.js sends HTML first and hydrates it later. Between the two, a button is visible and enabled but has no handler: Playwright's actionability checks pass and the click is lost. Playwright is faster than a user, so tests meet this gap more often.

**Incorrect (click before hydration):**

```typescript
test('opens the menu', async ({ page }) => {
  await page.goto('/dashboard');
  await page.getByRole('button', { name: 'Open menu' }).click(); // may do nothing
  await expect(page.getByRole('menu')).toBeVisible();
});
```

**Correct (fix the app: disable the control until it works):**

```tsx
// components/MenuButton.tsx
'use client';

import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

export function MenuButton({ onOpen }: { onOpen: () => void }) {
  // false in the server HTML and during hydration, true afterwards
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);

  return (
    <button type="button" disabled={!hydrated} onClick={onOpen}>
      Open menu
    </button>
  );
}
```

`click()` waits for an enabled button, so the test needs no change, and a user on a slow connection cannot press a dead button either.

**Correct (when you cannot change the app: repeat the action until it has an effect):**

```typescript
test('opens the menu', async ({ page }) => {
  await page.goto('/dashboard');

  await expect(async () => {
    await page.getByRole('button', { name: 'Open menu' }).click();
    await expect(page.getByRole('menu')).toBeVisible({ timeout: 500 });
  }).toPass();
});
```

Repeat only actions that are safe to run twice: opening a menu, not placing an order.

**No wait is needed for:**
- Links: they work as plain HTML links
- Forms with a Server Action: React replays a submit that happens before hydration

`networkidle` is not a hydration signal (see [wait-network-idle](wait-network-idle.md)).

Reference: [Playwright navigations: hydration](https://playwright.dev/docs/navigations#hydration)
