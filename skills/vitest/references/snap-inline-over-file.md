---
title: Prefer Inline Snapshots for Small Values
impact: MEDIUM
impactDescription: the expected value stands next to the code that produces it, in the test and in the diff
tags: snap, inline-snapshot, toMatchInlineSnapshot, readability
---

## Prefer Inline Snapshots for Small Values

Use `toMatchInlineSnapshot()` when the output fits on one screen. Leave the argument out; Vitest writes it into the test file on the first run.

**Incorrect (the expected value is in another file):**

```typescript
import { expect, it } from 'vitest'

it('serializes a user', () => {
  expect(serialize({ id: 1, name: 'Alice' })).toMatchSnapshot()
})
```

**Correct (written by Vitest, not by hand):**

```typescript
import { expect, it } from 'vitest'

it('serializes a user', () => {
  expect(serialize({ id: 1, name: 'Alice' })).toMatchInlineSnapshot(`
    {
      "id": 1,
      "name": "Alice",
    }
  `)
})
```

Do not type the snapshot yourself. The format sorts keys, puts a comma after every entry and prints dates without quotes, so a hand-written JSON string does not match.

**When NOT to use this pattern:**
- Long output: use `toMatchFileSnapshot('./expected.html')`, which keeps its own file extension, and await it
- A value you know in advance: use `toEqual`, which states the intent

Reference: [Vitest inline snapshots](https://vitest.dev/guide/snapshot#inline-snapshots)
