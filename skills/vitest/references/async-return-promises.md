---
title: Await Every Promise a Test Starts
impact: CRITICAL
impactDescription: a failed assertion in a forgotten promise leaves the test green
tags: async, promises, await, test-completion, unhandled-rejection
---

## Await Every Promise a Test Starts

Vitest ends a test when its function returns. An assertion in a promise that nobody awaits runs later. If it fails while the worker still runs, Vitest reports an unhandled rejection that is not tied to the test. If the worker has already stopped, nobody sees it and the run passes.

**Incorrect (the test passes before the assertion runs):**

```typescript
import { expect, it } from 'vitest'

it('fetches user data', () => {
  fetchUser(1).then((user) => {
    expect(user.name).toBe('Alice')
  })
})
```

**Correct (async test function):**

```typescript
import { expect, it } from 'vitest'

it('fetches user data', async () => {
  const user = await fetchUser(1)
  expect(user.name).toBe('Alice')
})
```

`forEach(async …)` drops its promises too. Use `for … of` with `await`, or `await Promise.all(items.map(async …))`. The type-aware lint rules `@typescript-eslint/no-floating-promises` and `no-misused-promises` find both mistakes.

Reference: [Vitest async tests](https://vitest.dev/guide/learn/async)
