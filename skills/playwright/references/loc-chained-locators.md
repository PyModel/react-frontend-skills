---
title: Chain Locators for Specificity
impact: HIGH
impactDescription: resolves strict mode violations without brittle selectors
tags: loc, chaining, filter, specificity, strictness, locators
---

## Chain Locators for Specificity

Actions and single-element assertions are strict: they throw when a locator matches more than one element. Narrow the locator by its container, its content or its visibility. `.first()` only hides the ambiguity.

**Incorrect (structure-dependent, then ambiguous):**

```typescript
// tests/products.spec.ts
test('add featured product to cart', async ({ page }) => {
  await page.goto('/products');

  // Brittle: depends on exact DOM structure
  await page.locator('section.featured-products div.product-card:first-child button.add-to-cart').click();

  // Throws "strict mode violation" when several products are listed
  await page.getByRole('button', { name: 'Add to Cart' }).click();
});
```

**Correct (from the container to the element):**

```typescript
// tests/products.spec.ts
test('add featured product to cart', async ({ page }) => {
  await page.goto('/products');

  await page
    .getByRole('region', { name: 'Featured Products' })
    .getByRole('listitem')
    .filter({ hasText: 'Wireless Headphones' })
    .getByRole('button', { name: 'Add to Cart' })
    .click();
});
```

**Filters combine:**

```typescript
const deals = page
  .getByRole('listitem')
  .filter({ has: page.getByText('In Stock') })
  .filter({ hasNot: page.getByText('Sold Out') });

await expect(deals).toHaveCount(3);
```

**Visible elements only (Playwright 1.63+):**

Responsive layouts often render a control twice, once per breakpoint, with one copy hidden. Next.js with Cache Components also keeps previous routes in the DOM, hidden. `getByRole` skips hidden elements; for other locators add `.visible()`.

```typescript
await page.getByLabel('Email').visible().fill('user@example.com');
```

To apply this to every locator, set `use: { locateOnlyVisible: true }` in the config (Playwright 1.66+).

**Scope an existing locator with `.within()` (Playwright 1.64+):**

`locator.within(parent)` combines two locators that you already have. `.nth()` and `.first()` resolve inside each parent separately.

```typescript
const saveButton = page.getByRole('button', { name: 'Save' });
await saveButton.within(page.getByRole('dialog')).click();

// The third cell of every row, not the third cell on the page
const thirdColumn = page.getByRole('cell').nth(2).within(page.getByRole('row'));
await expect(thirdColumn).toHaveText(['Apple', 'Banana', 'Cherry']);
```

Reference: [Filtering locators](https://playwright.dev/docs/locators#filtering-locators) · [Strictness](https://playwright.dev/docs/locators#strictness)
