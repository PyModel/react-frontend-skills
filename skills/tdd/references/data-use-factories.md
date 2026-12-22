---
title: Use Factories for Test Data Creation
impact: HIGH
impactDescription: a new required field is added in one factory instead of in every test
tags: data, factories, setup, maintainability
---

## Use Factories for Test Data Creation

A factory returns a valid object. The test overrides only the fields that it is about, so a reader sees what matters.

**Incorrect (which of these values changes the total?):**

```typescript
import { expect, it } from 'vitest'

it('applies the discount', () => {
  const invoice: Invoice = {
    id: '123',
    customer: 'Alice',
    currency: 'USD',
    lines: [{ name: 'Widget', price: 100, quantity: 2 }],
    discount: 0.1,
    createdAt: new Date('2026-01-01'),
  }
  expect(calculateTotal(invoice)).toBe(180)
})
```

**Correct (defaults in the factory, the relevant values in the test):**

```typescript
import { expect, it } from 'vitest'

let nextId = 1

function createInvoice(overrides: Partial<Invoice> = {}): Invoice {
  return {
    id: `invoice-${nextId++}`,
    customer: 'Any Customer',
    currency: 'USD',
    lines: [],
    discount: 0,
    createdAt: new Date('2026-01-01'),
    ...overrides,
  }
}

it('applies the discount', () => {
  const invoice = createInvoice({
    lines: [{ name: 'Widget', price: 100, quantity: 2 }],
    discount: 0.1,
  })
  expect(calculateTotal(invoice)).toBe(180)
})
```

- Annotate the return type. TypeScript then reports a missing field in the factory.
- State every value that the assertion depends on, also when it equals the default.
- Create the object in the call. A shared constant is changed by one test and read by another.

Reference: [Test factories: principle of minimal defaults, Radan Skoric](https://radan.dev/articles/test-factories-principal-of-minimal-defaults)
