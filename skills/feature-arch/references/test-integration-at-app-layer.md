---
title: Write Integration Tests at App Layer
impact: MEDIUM
impactDescription: finds defects in the connection between features
tags: test, integration, e2e, app-layer, playwright
---

## Write Integration Tests at App Layer

The page connects the features, so the test of the connection belongs to the page. A test inside one feature that renders other features breaks the import rule and has no clear owner.

**Incorrect (the test of checkout imports the cart):**

```typescript
// src/features/checkout/components/checkout-form.test.tsx
import { CartProvider } from '@/features/cart'

test('clears the cart after the order', () => {
  render(
    <CartProvider>
      <CheckoutForm />
    </CartProvider>
  )
})
```

**Correct (the page on its route, with the layout and the next page):**

```typescript
// src/app/pages/checkout-page.test.tsx
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { routes } from '../router'

beforeEach(clearCart) // A module-level store keeps its state between tests

test('clears the cart after the order', async () => {
  const user = userEvent.setup()
  addToCart({ id: 'desk', name: 'Oak desk', quantity: 1 })
  const router = createMemoryRouter(routes, { initialEntries: ['/checkout'] })
  render(<RouterProvider router={router} />, { wrapper: AppProviders })

  // findBy, because the router loads the page first
  await user.type(await screen.findByRole('textbox', { name: 'Email' }), 'ana@example.com')
  await user.click(screen.getByRole('button', { name: 'Place order' }))

  expect(await screen.findByRole('heading', { name: 'Order confirmed' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Cart, 0 items' })).toBeInTheDocument()
})
```

**For the most important journeys,** add one end-to-end test with the real server:

```typescript
// e2e/checkout.spec.ts
import { expect, test } from '@playwright/test'

test('a visitor can order a product', async ({ page }) => {
  await page.goto('/products/oak-desk')
  await page.getByRole('button', { name: 'Add to cart' }).click()
  await page.getByRole('link', { name: 'Checkout' }).click()
  await page.getByLabel('Email').fill('ana@example.com')
  await page.getByRole('button', { name: 'Place order' }).click()
  await expect(page.getByRole('heading', { name: 'Order confirmed' })).toBeVisible()
})
```

Test the details of a feature, such as each validation message, in the feature.

Reference: [Kent C. Dodds - the testing trophy](https://kentcdodds.com/blog/the-testing-trophy-and-testing-classifications) · [Playwright best practices](https://playwright.dev/docs/best-practices)
