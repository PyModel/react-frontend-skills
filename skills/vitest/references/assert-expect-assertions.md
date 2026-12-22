---
title: Use expect.assertions for Callbacks
impact: MEDIUM
impactDescription: a test whose callback never runs passes with zero assertions
tags: assert, expect.assertions, expect.hasAssertions, callbacks
---

## Use expect.assertions for Callbacks

When an assertion is inside a callback, a loop or a condition, state how many must run. `expect.assertions(n)` fails the test for any other count, and `expect.hasAssertions()` fails it for zero.

**Incorrect (passes when the event never fires):**

```typescript
import { expect, it } from 'vitest'

it('emits the saved item', () => {
  const emitter = new EventTarget()
  emitter.addEventListener('saved', (event) => {
    expect(event.type).toBe('saved')
  })
  save(emitter)
})
```

**Correct (record the event, assert after the call):**

```typescript
import { expect, it, vi } from 'vitest'

it('emits the saved item', () => {
  const onSaved = vi.fn()
  const emitter = new EventTarget()
  emitter.addEventListener('saved', onSaved)
  save(emitter)
  expect(onSaved).toHaveBeenCalledOnce()
})
```

An event target does not pass on what a listener throws. An assertion that fails there leaves the test green, and Vitest reports an unhandled error for the run.

**Correct (a callback that passes errors on: two assertions must run):**

```typescript
import { expect, it } from 'vitest'

it('visits both users', () => {
  expect.assertions(2) // fails when a user is skipped
  forEachUser((user) => {
    expect(user.email).toContain('@')
  })
})
```

To require at least one assertion in every test, set `expect: { requireAssertions: true }` in the `test` config. In concurrent tests, use `expect` from the test context (see [async-concurrent-expect](async-concurrent-expect.md)).

Reference: [expect.assertions](https://vitest.dev/api/expect#expect-assertions)
