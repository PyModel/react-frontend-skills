---
title: Let Actions Auto-Wait Before Interacting
impact: HIGH
impactDescription: actions already wait until the element can receive them
tags: wait, auto-wait, actionability, click, fill
---

## Let Actions Auto-Wait Before Interacting

`click()`, `fill()` and the other actions in the table wait until the element is ready. A manual wait before them adds nothing, and a one-time check such as `isDisabled()` before them adds a race.

**Incorrect (redundant manual waits):**

```typescript
// tests/form.spec.ts
test('submit contact form', async ({ page }) => {
  await page.goto('/contact');

  await page.getByLabel('Name').waitFor();
  await page.getByLabel('Name').fill('John Doe');

  const submit = page.getByRole('button', { name: 'Submit' });
  await submit.waitFor({ state: 'visible' });
  // Reads the state once: the button can become enabled a moment later
  if (!(await submit.isDisabled())) await submit.click();
});
```

**Correct (rely on auto-waiting):**

```typescript
// tests/form.spec.ts
test('submit contact form', async ({ page }) => {
  await page.goto('/contact');

  await page.getByLabel('Name').fill('John Doe');
  await page.getByLabel('Email').fill('john@example.com');
  await page.getByRole('button', { name: 'Submit' }).click();

  await expect(page.getByText('Message sent')).toBeVisible();
});
```

**What the common actions wait for:**

| Check | `click`, `check` | `fill` | `selectOption` | `hover` |
|-------|---|---|---|---|
| Visible | yes | yes | yes | yes |
| Stable (not animating) | yes | - | - | yes |
| Receives events (not covered) | yes | - | - | yes |
| Enabled | yes | yes | yes | - |
| Editable | - | yes | - | - |
| Not inert | yes | yes | yes | - |

`press`, `focus` and `setInputFiles` check none of these.

Do not use `{ force: true }` to get past a covered element: a user could not click it either.

**Wait explicitly for a result, not for readiness:** use an assertion after the action.

```typescript
await page.getByRole('button', { name: 'Delete' }).click();
await expect(page.getByRole('dialog')).toBeHidden();
```

Reference: [Playwright auto-waiting](https://playwright.dev/docs/actionability)
