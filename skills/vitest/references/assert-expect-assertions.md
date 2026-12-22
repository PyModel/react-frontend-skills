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

**Correct (one assertion must run):**

```typescript
import { expect, it } from 'vitest'

it('emits the saved item', () => {
  expect.assertions(1)
  const emitter = new EventTarget()
  emitter.addEventListener('saved', (event) => {
    expect(event.type).toBe('saved')
  })
  save(emitter)
})
```

**Better (assert after the call, so no count is needed):**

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

To require at least one assertion in every test, set `expect: { requireAssertions: true }` in the `test` config. In concurrent tests, use `expect` from the test context (see [async-concurrent-expect](async-concurrent-expect.md)).

Reference: [expect.assertions](https://vitest.dev/api/expect#expect-assertions)
