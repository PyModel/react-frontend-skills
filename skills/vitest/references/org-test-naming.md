---
title: Name the Behavior, Not the Function
impact: LOW
impactDescription: the name is the first thing that you read when the test fails in CI
tags: org, naming, conventions, readability
---

## Name the Behavior, Not the Function

State the result and the condition in a few words: "returns 0 for an empty cart". A reader must know what broke without opening the test. Follow the style of the project for a "should" prefix; it adds no information.

**Incorrect (a failure of "handles edge case" says nothing):**

```typescript
import { describe, expect, it } from 'vitest'

describe('formatPrice', () => {
  it('works', () => {
    expect(formatPrice(10, 'USD')).toBe('$10.00')
  })
  it('handles edge case', () => {
    expect(formatPrice(-5.5, 'USD')).toBe('-$5.50')
  })
})
```

**Correct (short, and specific):**

```typescript
import { describe, expect, it } from 'vitest'

describe('formatPrice', () => {
  it('formats USD with two decimals', () => {
    expect(formatPrice(10, 'USD')).toBe('$10.00')
  })
  it('puts the minus sign before the currency', () => {
    expect(formatPrice(-5.5, 'USD')).toBe('-$5.50')
  })
})
```

Reference: [Vitest: naming tests](https://vitest.dev/guide/learn/testing-in-practice#naming-tests)
