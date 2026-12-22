---
title: Handle Session Storage for Auth
impact: MEDIUM-HIGH
impactDescription: restores tokens that storageState does not save
tags: auth, session-storage, indexeddb, storage-state, tokens
---

## Handle Session Storage for Auth

`storageState` saves cookies and localStorage. IndexedDB needs an option, and sessionStorage is never saved. If tests start logged out although the state file exists, check where the app keeps its token.

**Incorrect (the token is in sessionStorage, so the file does not contain it):**

```typescript
// auth.setup.ts
setup('authenticate', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('user@example.com');
  await page.getByLabel('Password').fill('password');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await page.context().storageState({ path: 'playwright/.auth/user.json' });
});
```

**Correct (save sessionStorage in the setup, restore it with an init script):**

```typescript
// auth.setup.ts
import { test as setup } from '@playwright/test';
import fs from 'node:fs';

setup('authenticate', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('user@example.com');
  await page.getByLabel('Password').fill('password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL('/dashboard');

  await page.context().storageState({ path: 'playwright/.auth/user.json' });
  const session = await page.evaluate(() => JSON.stringify(sessionStorage));
  fs.writeFileSync('playwright/.auth/session.json', session);
});
```

```typescript
// tests/fixtures.ts
import { test as base, type BrowserContext } from '@playwright/test';
import fs from 'node:fs';

export const test = base.extend<{ context: BrowserContext }>({
  context: async ({ context, baseURL }, use) => {
    const entries: Record<string, string> = JSON.parse(
      fs.readFileSync('playwright/.auth/session.json', 'utf8')
    );
    // Runs before the page's scripts, on every navigation and in every frame
    await context.addInitScript(
      ({ entries, origin }) => {
        if (window.location.origin !== origin) return;
        for (const [key, value] of Object.entries(entries)) sessionStorage.setItem(key, value);
      },
      { entries, origin: new URL(baseURL!).origin }
    );
    await use(context);
  },
});

export { expect } from '@playwright/test';
```

The origin check keeps the token out of third-party frames. The script also restores the token after a sign-out, so test sign-out without this fixture.

**Tokens in IndexedDB, for example Firebase Authentication:**

```typescript
await page.context().storageState({ path: 'playwright/.auth/user.json', indexedDB: true });
```

Reference: [Playwright session storage](https://playwright.dev/docs/auth#session-storage)
