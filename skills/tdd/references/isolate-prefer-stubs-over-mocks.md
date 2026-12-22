---
title: Prefer Stubs Over Mocks for Queries
impact: HIGH
impactDescription: an assertion on a read call fails when you batch or cache reads, although the result is the same
tags: isolate, stubs, mocks, test-doubles
---

## Prefer Stubs Over Mocks for Queries

A stub returns prepared data. A mock also checks that it was called. For a function that only reads, check the result that depends on the data. Check the call only for a function that changes something outside, such as `sendEmail` or `charge`.

**Incorrect (breaks when the prices are read in one call):**

```typescript
import { expect, it, vi } from 'vitest'

it('charges the total', async () => {
  const getPrice = vi.fn(async (_id: string) => 50)
  const charge = vi.fn(async (_amount: number) => {})

  await checkout(['a', 'b'], { getPrice, charge })

  expect(getPrice).toHaveBeenCalledTimes(2)
  expect(getPrice).toHaveBeenNthCalledWith(1, 'a')
  expect(charge).toHaveBeenCalled()
})
```

**Correct (stub the query, verify the command):**

```typescript
import { expect, it, vi } from 'vitest'

it('charges the total once', async () => {
  const prices: Record<string, number> = { a: 20, b: 30 }
  const charge = vi.fn(async (_amount: number) => {})

  await checkout(['a', 'b'], { getPrice: async (id) => prices[id] ?? 0, charge })

  expect(charge).toHaveBeenCalledExactlyOnceWith(50)
})
```

The amount 50 proves that the prices were read. No second check is necessary.

Reference: [Software Engineering at Google: interaction testing](https://abseil.io/resources/swe-book/html/ch13.html), [Mocks Aren't Stubs, Martin Fowler](https://martinfowler.com/articles/mocksArentStubs.html)
