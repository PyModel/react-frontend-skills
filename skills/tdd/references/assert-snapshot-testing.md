---
title: Use Snapshots for Existing Output, Not for New Behavior
impact: MEDIUM
impactDescription: a new snapshot passes on its first run, so there is no red phase
tags: assert, snapshot, characterization, regression
---

## Use Snapshots for Existing Output, Not for New Behavior

The first run of a snapshot test records what the code returns, right or wrong. For new behavior, write the expected value yourself. Use a snapshot to protect existing output before you refactor.

**Incorrect (records the result of the first attempt as correct):**

```typescript
import { expect, it } from 'vitest'

it('formats a price', () => {
  expect(formatPrice(1234.5, 'USD')).toMatchInlineSnapshot()
})
```

**Correct (new behavior: the requirement is in the test, and it is red first):**

```typescript
import { expect, it } from 'vitest'

it('formats a price with a thousands separator', () => {
  expect(formatPrice(1234.5, 'USD')).toBe('$1,234.50')
})
```

**Correct (existing behavior: record it, then refactor):**

```typescript
import { expect, it } from 'vitest'

it('keeps the invoice email as it is', async () => {
  const email = renderInvoiceEmail({ customer: 'Alice', total: 100 })
  await expect(email).toMatchFileSnapshot('./__snapshots__/invoice-email.html')
})
```

Read a snapshot when it is created, and read each diff before you update it. The `vitest` skill covers size, dates and ids.

Reference: [Vitest snapshot](https://vitest.dev/guide/snapshot)
