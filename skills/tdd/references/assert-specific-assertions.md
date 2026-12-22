---
title: Use Specific Assertions
impact: MEDIUM
impactDescription: the failure message shows the received value instead of "expected false to be true"
tags: assert, specific, matchers, clarity
---

## Use Specific Assertions

In the red phase you read the failure message to see whether the test fails for the right reason. Pass the value to `expect` and let the matcher compare.

**Incorrect ("expected false to be true"):**

```typescript
import { expect, it } from 'vitest'

it('keeps only active members', () => {
  const result = filterActive([
    { id: '1', active: true },
    { id: '2', active: false },
  ])
  expect(result.length === 1).toBe(true)
  expect(result[0]?.id === '1').toBe(true)
})
```

**Correct (one assertion, and a diff of the whole result):**

```typescript
import { expect, it } from 'vitest'

it('keeps only active members', () => {
  const result = filterActive([
    { id: '1', active: true },
    { id: '2', active: false },
  ])
  expect(result).toEqual([{ id: '1', active: true }])
})
```

Use `toMatchObject` when only some fields matter, `toHaveLength` for a count, `toContain` for one string or number, and `toContainEqual` for one object. The `vitest` skill has the full table of matchers.

Reference: [Vitest expect](https://vitest.dev/api/expect)
