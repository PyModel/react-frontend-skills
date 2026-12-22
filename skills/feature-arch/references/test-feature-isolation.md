---
title: Test Features in Isolation
impact: MEDIUM
impactDescription: a failing test points to the feature with the defect
tags: test, isolation, props, msw
---

## Test Features in Isolation

A feature that gets its data as props needs no other feature in its test. If a test must mock `@/features/cart`, the component imports another feature: correct the component, not the test.

**Incorrect (the mock hides a forbidden import):**

```typescript
vi.mock('@/features/cart', () => ({
  useCart: () => ({ items: [{ id: 'desk', name: 'Oak desk', quantity: 1 }] }),
}))

test('shows the items', () => {
  render(<CheckoutForm />)
  expect(screen.getByText('Oak desk')).toBeInTheDocument()
})
```

**Correct (plain values in, a callback out):**

```typescript
test('reports the order', async () => {
  const user = userEvent.setup()
  const onOrderPlaced = vi.fn()
  render(<CheckoutForm items={[{ id: 'desk', name: 'Oak desk', quantity: 1 }]} onOrderPlaced={onOrderPlaced} />)

  await user.type(screen.getByRole('textbox', { name: 'Email' }), 'ana@example.com')
  await user.click(screen.getByRole('button', { name: 'Place order' }))

  // The MSW handler of the feature returns this id
  await waitFor(() => expect(onOrderPlaced).toHaveBeenCalledWith({ id: 'order-1' }))
})
```

- Use the real hooks and components of the feature. Mock only the network, with MSW (see the `msw` skill).
- Test through the public API of the feature, as the page uses it.

Reference: [Testing Library - guiding principles](https://testing-library.com/docs/guiding-principles) · [Bulletproof React - testing](https://github.com/alan2207/bulletproof-react/blob/master/docs/testing.md)
