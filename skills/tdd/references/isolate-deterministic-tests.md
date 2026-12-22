---
title: Write Deterministic Tests
impact: HIGH
impactDescription: a test that depends on the clock or on chance fails without a code change
tags: isolate, determinism, reliability, fake-timers, random
---

## Write Deterministic Tests

Control the inputs that change by themselves: the time, the time zone and random values.

**Incorrect (fails when the clock moves between the two calls, or when the shuffle returns the same order):**

```typescript
import { expect, it } from 'vitest'

it('expires after one hour', () => {
  expect(createToken().expiresAt).toBe(Date.now() + 3_600_000)
})

it('shuffles', () => {
  expect(shuffle([1, 2, 3])).not.toEqual([1, 2, 3])
})
```

**Correct (fixed clock, random source as a parameter):**

```typescript
import { afterEach, expect, it, vi } from 'vitest'

afterEach(() => {
  vi.useRealTimers()
})

it('expires after one hour', () => {
  vi.setSystemTime(new Date('2026-06-15T10:00:00Z'))
  expect(createToken().expiresAt).toBe(Date.parse('2026-06-15T11:00:00Z'))
})

// Fisher-Yates: function shuffle<T>(items: T[], random = Math.random): T[]
it('moves the first item to the end when random returns 0', () => {
  expect(shuffle([1, 2, 3], () => 0)).toEqual([2, 3, 1])
})

it('keeps all items', () => {
  expect(shuffle([1, 2, 3]).toSorted()).toEqual([1, 2, 3])
})
```

For the time zone, set `process.env.TZ = 'UTC'` at the top of the Vitest config file.

Reference: [Eradicating Non-Determinism in Tests, Martin Fowler](https://martinfowler.com/articles/nonDeterminism.html), [Vitest: mocking dates](https://vitest.dev/guide/mocking/dates)
