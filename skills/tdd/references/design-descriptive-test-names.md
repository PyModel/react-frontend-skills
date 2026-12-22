---
title: Use Descriptive Test Names
impact: MEDIUM
impactDescription: the name of the failed test is the first thing that you read in CI
tags: design, naming, readability, documentation
---

## Use Descriptive Test Names

Name the condition and the expected result. In TDD you write the name first, so it also states what you build next. Use one style in the whole project.

**Incorrect (a failure of these names says nothing):**

```typescript
import { expect, it } from 'vitest'

it('divide', () => {
  expect(divide(10, 2)).toBe(5)
})

it('should work correctly with zero', () => {
  expect(() => divide(10, 0)).toThrow(RangeError)
})
```

**Correct (condition and result):**

```typescript
import { describe, expect, it } from 'vitest'

describe('divide', () => {
  it('returns the quotient', () => {
    expect(divide(10, 2)).toBe(5)
  })

  it('throws a RangeError for a zero divisor', () => {
    expect(() => divide(10, 0)).toThrow(RangeError)
  })
})
```

- Leave out filler such as "should correctly".
- Do not name internal functions. "sorts by name" stays true when the algorithm changes.

Reference: [Vitest: naming tests](https://vitest.dev/guide/learn/testing-in-practice#naming-tests)
