---
title: Every Test Must Have Assertions
impact: HIGH
impactDescription: a test without an assertion passes unless the code throws
tags: assert, assertions, verification, requireAssertions
---

## Every Test Must Have Assertions

A test that only calls the code raises the coverage and proves nothing about the result.

**Incorrect (passes when `pay` does nothing):**

```typescript
import { it } from 'vitest'

it('pays an order', () => {
  const order = new Order({ total: 100 })
  order.pay()
})
```

**Correct (check the effect):**

```typescript
import { expect, it } from 'vitest'

it('pays an order', () => {
  const order = new Order({ total: 100 })
  order.pay()
  expect(order.status).toBe('paid')
})
```

**Correct (let Vitest fail every test without an assertion):**

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: { expect: { requireAssertions: true } },
})
```

"Does not throw" is a real result for some functions. Write it down: `expect(() => migrate()).not.toThrow()`.

Reference: [Vitest expect.requireAssertions](https://vitest.dev/config/expect), [Assertion Free Testing, Martin Fowler](https://martinfowler.com/bliki/AssertionFreeTesting.html)
