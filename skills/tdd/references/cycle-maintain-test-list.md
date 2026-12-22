---
title: Maintain a Test List
impact: HIGH
impactDescription: the list says which cases are left, so error cases are not forgotten
tags: cycle, planning, test-list, todo
---

## Maintain a Test List

Before the first test, list the cases that the new behavior must handle: the basic case, the limits and the errors. Then turn one entry at a time into a test. The list is about behavior, not about the design of the code.

**Incorrect (ends when nothing more comes to mind):**

```typescript
import { expect, it } from 'vitest'

it('parses an object', () => {
  expect(parseConfig('{"port": 80}')).toEqual({ port: 80 })
})
// Done? Invalid JSON was never considered
```

**Correct (the list is in the test file, and the report counts what is left):**

```typescript
import { describe, expect, it } from 'vitest'

describe('parseConfig', () => {
  it('parses an object', () => {
    expect(parseConfig('{"port": 80}')).toEqual({ port: 80 })
  })

  it('rejects invalid JSON', () => {
    expect(() => parseConfig('{port}')).toThrow('Invalid JSON')
  })

  it.todo('rejects an array at the top level')
  it.todo('returns the defaults for an empty object')
})
```

- Add new cases to the list when you discover them, and finish the current test first.
- Do not write all the tests before the code. The first one often changes the interface.
- The feature is complete when no `todo` is left.

Reference: [Canon TDD, Kent Beck](https://newsletter.kentbeck.com/p/canon-tdd), [Vitest test.todo](https://vitest.dev/api/test#test-todo)
