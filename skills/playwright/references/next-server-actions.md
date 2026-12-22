---
title: Test Server Actions End-to-End
impact: MEDIUM
impactDescription: covers the form, the action on the server and the updated page together
tags: next, server-actions, forms, mutations, testing
---

## Test Server Actions End-to-End

Test a Server Action through its form. Assert the feedback and the saved result, not only the click. The page must show what the server stored.

**Incorrect (stops at the click):**

```typescript
// tests/contact.spec.ts
test('submit form', async ({ page }) => {
  await page.goto('/contact');
  await page.getByLabel('Name').fill('John');
  await page.getByRole('button', { name: 'Send Message' }).click();
  // Passes even when the action throws
});
```

**Correct (result and errors):**

```typescript
// tests/contact.spec.ts
test('sends a message', async ({ page }) => {
  await page.goto('/contact');
  await page.getByLabel('Name').fill('John Doe');
  await page.getByLabel('Email').fill('john@example.com');
  await page.getByRole('button', { name: 'Send Message' }).click();

  await expect(page.getByText('Message sent successfully')).toBeVisible();
  // React resets uncontrolled fields after the action
  await expect(page.getByLabel('Name')).toHaveValue('');
});

test('shows validation errors and keeps the input', async ({ page }) => {
  await page.goto('/contact');
  await page.getByLabel('Email').fill('john@example.com');
  await page.getByRole('button', { name: 'Send Message' }).click();

  await expect(page.getByText('Name is required')).toBeVisible();
  // Fails unless the action returns the values for `defaultValue`
  await expect(page.getByLabel('Email')).toHaveValue('john@example.com');
});
```

**Pending state:** the browser sends the action as a `POST` to the page's URL. Hold that request and release it from the test.

```typescript
test('disables the button while sending', async ({ page }) => {
  const { promise: released, resolve: release } = Promise.withResolvers<void>();
  await page.route('/contact', async (route) => {
    if (route.request().method() === 'POST') await released;
    await route.continue();
  });

  await page.goto('/contact');
  await page.getByLabel('Name').fill('John Doe');
  await page.getByRole('button', { name: 'Send Message' }).click();
  await expect(page.getByRole('button', { name: 'Sending...' })).toBeDisabled();

  release();
  await expect(page.getByText('Message sent successfully')).toBeVisible();
});
```

Do not fulfill the `POST` with a mock: the response is an internal React format.

Reference: [Mutating data](https://nextjs.org/docs/app/getting-started/mutating-data) · [React form](https://react.dev/reference/react-dom/components/form)
