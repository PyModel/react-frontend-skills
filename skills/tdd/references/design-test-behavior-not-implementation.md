---
title: Test Behavior Not Implementation
impact: CRITICAL
impactDescription: tests of internals fail after a harmless refactoring, and can pass when the behavior is broken
tags: design, behavior, black-box, maintainability
---

## Test Behavior Not Implementation

Check what a caller can observe: return values, errors, rendered output and calls to external systems. If a refactoring keeps the behavior, the test must stay green.

**Incorrect (fails when the internal Map is renamed, although nothing broke):**

```typescript
import { expect, it } from 'vitest'

it('caches the user', async () => {
  const users = new UserStore(async (id) => ({ id, name: 'Alice' }))
  await users.get('1')
  expect(users['cache'].has('1')).toBe(true)
})
```

**Correct (what the cache is for: one request):**

```typescript
import { expect, it, vi } from 'vitest'

it('requests a user only once', async () => {
  const fetchUser = vi.fn(async (id: string) => ({ id, name: 'Alice' }))
  const users = new UserStore(fetchUser)

  await users.get('1')
  expect(await users.get('1')).toEqual({ id: '1', name: 'Alice' })

  expect(fetchUser).toHaveBeenCalledOnce()
})
```

Here the number of requests is the behavior, because the request leaves the system. A spy on one of your own helper functions is a test of the implementation.

Reference: [Testing Implementation Details, Kent C. Dodds](https://kentcdodds.com/blog/testing-implementation-details), [Vitest: what to test](https://vitest.dev/guide/learn/testing-in-practice#what-to-test)
