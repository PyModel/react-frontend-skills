---
title: Await Async Assertions
impact: HIGH
impactDescription: Vitest 5 fails a test that does not await rejects, resolves or expect.poll
tags: async, promises, assertions, rejects, resolves, poll
---

## Await Async Assertions

`.resolves`, `.rejects`, `expect.poll` and `toMatchFileSnapshot` return a promise. Vitest fails a test that leaves one unawaited, even when the assertion itself would pass.

**Incorrect (fails with "Promise returned by … was not awaited"):**

```typescript
import { expect, it } from 'vitest'

it('rejects an invalid user', () => {
  expect(api.createUser({ name: '' })).rejects.toThrow('Name required')
})
```

**Correct (awaited assertion):**

```typescript
import { expect, it } from 'vitest'

it('rejects an invalid user', async () => {
  await expect(api.createUser({ name: '' })).rejects.toThrow('Name required')
})
```

Reference: [Vitest expect](https://vitest.dev/api/expect#rejects)
