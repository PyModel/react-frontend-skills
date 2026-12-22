---
title: Debug Locally with UI Mode and the Inspector
impact: LOW-MEDIUM
impactDescription: shows the page at every step instead of an error message only
tags: debug, inspector, ui-mode, breakpoints, interactive, development
---

## Debug Locally with UI Mode and the Inspector

To write or repair a test on your machine, use UI mode: it runs tests in watch mode and shows the page before and after every action. Use the Inspector to stop at one line and step from there.

**Incorrect (print debugging):**

```typescript
// tests/checkout.spec.ts
test('complete checkout', async ({ page }) => {
  await page.goto('/checkout');
  console.log(await page.content()); // one moment, no layout, no overlay
  await page.getByRole('button', { name: 'Pay' }).click();
});
```

**Correct (interactive tools):**

```bash
# UI mode: timeline, DOM snapshots, network, locator picker, watch
npx playwright test --ui

# Inspector: one test, step by step
npx playwright test tests/checkout.spec.ts:12 --debug

# Only what failed in the last run (UI mode ignores --last-failed)
npx playwright test --last-failed --debug
```

`--debug` runs headed with one worker, without a timeout, and stops after the first failure.

**Stop at one line:**

```typescript
await page.goto('/checkout');
await page.pause(); // opens the Inspector in a headed run; remove it before you commit
await page.getByRole('button', { name: 'Pay' }).click();
```

In VS Code, use the official Playwright extension. It runs and debugs single tests from the editor and needs no `launch.json`.

**In a terminal without a display, and for coding agents:** `--debug=cli` pauses the test and prints the command that attaches to it.

For a failure on CI, open its trace (see [debug-trace-viewer](debug-trace-viewer.md)).

Reference: [Debugging tests](https://playwright.dev/docs/debug) · [UI mode](https://playwright.dev/docs/test-ui-mode)
