---
title: Use Setup and Teardown Hooks Appropriately
impact: MEDIUM
impactDescription: values that are hidden in beforeEach make the expected result unexplained
tags: org, setup, teardown, beforeEach, afterEach
---

## Use Setup and Teardown Hooks Appropriately

Use hooks for infrastructure that every test in the block needs, such as a fake clock or a temporary directory. Create the data that explains the result in the test.

**Incorrect (why 180? The answer is above, in the hook):**

```typescript
import { beforeEach, expect, it } from 'vitest'

let invoice: Invoice

beforeEach(() => {
  invoice = createInvoice({ lines: [{ name: 'Widget', price: 100, quantity: 2 }], discount: 0.1 })
})

it('calculates the total', () => {
  expect(calculateTotal(invoice)).toBe(180)
})
```

**Correct (infrastructure in the hook, data in the test):**

```typescript
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

beforeEach(() => {
  vi.useFakeTimers({ now: new Date('2026-06-15') })
})

afterEach(() => {
  vi.useRealTimers()
})

it('is overdue after the due date', () => {
  const invoice = createInvoice({ dueDate: new Date('2026-06-14') })
  expect(isOverdue(invoice)).toBe(true)
})
```

- Clean up in `afterEach`, not at the end of the test. A failed assertion skips the rest of the test.
- When only some tests need a resource, use a `test.extend` fixture. Vitest creates it only for the tests that ask for it.

Reference: [Vitest hooks](https://vitest.dev/api/hooks), [Test context](https://vitest.dev/guide/test-context)
