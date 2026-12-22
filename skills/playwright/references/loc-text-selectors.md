---
title: Use getByText for Static Content
impact: HIGH
impactDescription: finds non-interactive content by what the user reads
tags: loc, getByText, content, selectors, text
---

## Use getByText for Static Content

Use `getByText` for content without a role of its own, such as paragraphs, spans and messages. For headings, buttons and links use `getByRole` with a name, which also checks that the element is what it looks like.

**Incorrect (selecting by structure):**

```typescript
// tests/homepage.spec.ts
test('displays welcome message', async ({ page }) => {
  await page.goto('/');

  // Breaks when the class name changes
  await expect(page.locator('.hero-subtitle')).toBeVisible();

  // Throws when the page has more than one paragraph
  await expect(page.locator('p')).toContainText('Get started');
});
```

**Correct (selecting by text content):**

```typescript
// tests/homepage.spec.ts
test('displays welcome message', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'Welcome to our platform' })).toBeVisible();
  await expect(page.getByText('Get started in five minutes')).toBeVisible();
});
```

**Matching:**

```typescript
page.getByText('Sign up today'); // substring, any case: "Sign up today and save"
page.getByText('Sign up today', { exact: true }); // the whole text, same case
page.getByText(/sign up (today|now)/i); // regular expression
```

Whitespace is normalized, also with `exact`.

**When NOT to use getByText:** numbers, dates and user content change with the data. Locate the element by role or test id and assert its text:

```typescript
await expect(page.getByTestId('user-count')).toHaveText('42 users');
```

Reference: [Locate by text](https://playwright.dev/docs/locators#locate-by-text)
