---
title: Assert on Error Messages and Types
impact: MEDIUM
impactDescription: toThrow() without an argument also passes for a TypeError from a typo
tags: assert, errors, exceptions, specificity
---

## Assert on Error Messages and Types

State which error you expect. In TDD this is important: before the function exists, the call throws too, so `toThrow()` is green from the start.

**Incorrect (green without any implementation):**

```typescript
import { expect, it } from 'vitest'

it('rejects a negative amount', () => {
  expect(() => withdraw(-1)).toThrow()
})
```

**Correct (the class, the message or the fields):**

```typescript
import { expect, it } from 'vitest'

it('rejects a negative amount', () => {
  expect(() => withdraw(-1)).toThrow(ValidationError)
  expect(() => withdraw(-1)).toThrow('Amount must be positive')
})

it('names the invalid field', () => {
  expect(() => withdraw(-1)).toThrow(expect.objectContaining({ field: 'amount' }))
})

it('rejects an unknown account', async () => {
  await expect(getAccount('missing')).rejects.toThrow(/missing/)
})
```

Check the class or a code when callers depend on it. Check the text only when a user sees it, or when it carries data such as the id.

Reference: [Vitest toThrow](https://vitest.dev/api/expect#tothrow)
