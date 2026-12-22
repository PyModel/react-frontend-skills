---
title: Wait for Conditions, Not for Time
impact: HIGH
impactDescription: a fixed delay is too short on a slow machine and wasted on a fast one
tags: async, waitFor, waitUntil, polling, expect.poll, flaky-tests
---

## Wait for Conditions, Not for Time

Retry until the expected state appears. `vi.waitFor` repeats a callback until it stops throwing (every 50 ms, for at most 1 second by default).

**Incorrect (guesses how long loading takes):**

```typescript
import { expect, it } from 'vitest'

it('loads data', async () => {
  const loader = new DataLoader()
  loader.start()

  await new Promise((resolve) => setTimeout(resolve, 500))
  expect(loader.items).toEqual([1, 2, 3])
})
```

**Correct (retries the assertion):**

```typescript
import { expect, it, vi } from 'vitest'

it('loads data', async () => {
  const loader = new DataLoader()
  loader.start()

  await vi.waitFor(() => expect(loader.items).toEqual([1, 2, 3]), {
    timeout: 5000,
    message: 'items loaded', // starts the error message
  })
})
```

**Correct (polls a value):**

```typescript
await expect
  .poll(
    async ({ signal }) => {
      const response = await fetch('https://api.example.com/jobs/42', { signal })
      return response.json()
    },
    { timeout: 5000, interval: 200 },
  )
  .toMatchObject({ status: 'done' })
```

`expect.poll` fails when `timeout` expires, also if the callback would resolve later. Pass `signal` on to cancel that work.

**When NOT to use this pattern:**
- React components: use `findBy*` or `waitFor` from Testing Library, which wrap updates in `act()`
- Timers in your own code: use fake timers (see [async-fake-timers](async-fake-timers.md))

Reference: [vi.waitFor](https://vitest.dev/api/vi#vi-waitfor), [expect.poll](https://vitest.dev/api/expect#poll)
