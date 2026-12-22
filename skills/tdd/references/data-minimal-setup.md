---
title: Keep Test Setup Minimal
impact: MEDIUM
impactDescription: a long setup hides the one value that the test is about
tags: data, setup, minimal, focused
---

## Keep Test Setup Minimal

Set up only what changes the result. If a function needs a large object but reads one field, the test shows a design problem: let the function take that field.

**Incorrect (a cart, a customer and an address to test an email address):**

```typescript
import { expect, it } from 'vitest'

it('rejects an email without a domain', () => {
  const cart = createCart(['book', 'pen'])
  const errors = validateCheckout({
    cart,
    customer: { name: 'John Doe', email: 'john@' },
    address: { street: '123 Main St', city: 'Springfield', zip: '12345' },
  })
  expect(errors).toEqual(['missing domain'])
})
```

**Correct (the smallest unit that has the behavior):**

```typescript
import { expect, it } from 'vitest'

it('rejects an email without a domain', () => {
  expect(validateEmail('john@')).toEqual({ valid: false, reason: 'missing domain' })
})
```

- Remove a line of the setup and run the test. If it stays green, the line was not necessary.
- When the large object is necessary, use a factory (see [data-use-factories](data-use-factories.md)).

Reference: [Software Engineering at Google: complete and concise tests](https://abseil.io/resources/swe-book/html/ch12.html)
