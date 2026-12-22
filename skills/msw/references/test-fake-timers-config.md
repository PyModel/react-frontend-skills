---
title: Keep queueMicrotask Real and Advance the Clock
impact: HIGH
impactDescription: a faked queueMicrotask or a stopped clock leaves mocked requests pending until the test times out
tags: test, timers, vitest, jest, queueMicrotask, fake-timers, delay
---

## Keep queueMicrotask Real and Advance the Clock

Node's `fetch` uses `queueMicrotask` to read bodies, so a request hangs when that function is faked. `vi.useFakeTimers()` leaves it (and `nextTick`) real by default. `setTimeout` is faked, so `delay()` in a handler and the polling of `findBy*` wait for the fake clock.

**Incorrect (fakes queueMicrotask, so fetch never settles):**

```typescript
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'Date', 'queueMicrotask'] })
})
```

**Correct (Vitest defaults, with a clock that moves):**

```typescript
beforeEach(() => {
  // Advances fake time with real time, so findBy* and delay() make progress
  vi.useFakeTimers({ shouldAdvanceTime: true })
})

afterEach(() => {
  vi.useRealTimers()
})
```

**Correct (jump over a long mocked delay):**

```typescript
import { http, HttpResponse } from 'msw/http'
import { delay } from 'msw/utils/delay'

it('returns the slow report', async () => {
  vi.useFakeTimers()
  server.use(
    http.get('/api/report', async () => {
      await delay(5_000)
      return HttpResponse.json({ ready: true })
    })
  )

  const response = fetch('/api/report')
  await vi.advanceTimersByTimeAsync(5_000)

  expect((await response).ok).toBe(true)
})
```

**Jest** fakes `queueMicrotask` by default. Exclude it: `jest.useFakeTimers({ doNotFake: ['queueMicrotask'] })`.

Reference: [MSW debugging runbook](https://mswjs.io/docs/runbook), [Vitest fakeTimers.toFake](https://vitest.dev/config/faketimers)
