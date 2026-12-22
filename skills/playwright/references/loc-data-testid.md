---
title: Use data-testid When Role and Text Do Not Identify the Element
impact: HIGH
impactDescription: stable selectors for elements without a role, label or fixed text
tags: loc, data-testid, testing, selectors, attributes
---

## Use data-testid When Role and Text Do Not Identify the Element

Some elements have no role, label or fixed text: a chart, a changing number, a wrapper. Give them a `data-testid`. It is an explicit contract with the tests, so nobody changes it by accident. Users cannot see it, so prefer `getByRole` and `getByLabel` when they identify the element.

**Incorrect (fragile selectors for dynamic content):**

```typescript
// tests/dashboard.spec.ts
test('shows user stats', async ({ page }) => {
  await page.goto('/dashboard');

  // Breaks when CSS class changes
  await expect(page.locator('.stat-card:first-child .value')).toHaveText('42');

  // Breaks when order changes
  await expect(page.locator('div:nth-child(3)')).toContainText('Revenue');
});
```

**Correct (a test id where nothing else is stable):**

```tsx
// components/StatsCard.tsx
type StatsCardProps = { id: string; label: string; value: number };

export function StatsCard({ id, label, value }: StatsCardProps) {
  return (
    <div className="stat-card">
      <span className="label">{label}</span>
      <span className="value" data-testid={`stat-${id}`}>
        {value}
      </span>
    </div>
  );
}
```

```typescript
// tests/dashboard.spec.ts
test('shows user stats', async ({ page }) => {
  await page.goto('/dashboard');

  await expect(page.getByTestId('stat-active-users')).toHaveText('42');
  // A button has a role and a name: no test id needed
  await page.getByRole('button', { name: 'Refresh' }).click();
});
```

Use a fixed id, not the visible label: a test id built from `label` changes with the text and its translation.

**Custom test ID attribute:**

```typescript
// playwright.config.ts
export default defineConfig({
  use: { testIdAttribute: 'data-pw' },
});
```

Reference: [Locate by test id](https://playwright.dev/docs/locators#locate-by-test-id)
