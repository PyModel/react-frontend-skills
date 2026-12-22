---
title: Use Fake Timers for Time-Dependent Code
impact: HIGH
impactDescription: a one-second debounce is tested without waiting one second, and without a race
tags: async, timers, fake-timers, vi.useFakeTimers, setSystemTime, user-event
---

## Use Fake Timers for Time-Dependent Code

Control the clock instead of waiting for it. `vi.useFakeTimers()` replaces `setTimeout`, `setInterval`, `Date` and the other timer APIs. Restore them after each test, because the next test in the file inherits the fake clock.

**Incorrect (waits in real time, and fails when the machine is slow):**

```typescript
import { expect, it, vi } from 'vitest'

it('calls the function after the delay', async () => {
  const callback = vi.fn()
  debounce(callback, 1000)()

  await new Promise((resolve) => setTimeout(resolve, 1100))
  expect(callback).toHaveBeenCalledOnce()
})
```

**Correct (advance the clock):**

```typescript
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

it('calls the function after the delay', () => {
  const callback = vi.fn()
  debounce(callback, 1000)()

  vi.advanceTimersByTime(999)
  expect(callback).not.toHaveBeenCalled()

  vi.advanceTimersByTime(1)
  expect(callback).toHaveBeenCalledOnce()
})
```

- Use the `Async` variants (`await vi.advanceTimersByTimeAsync(ms)`) when a promise must settle between timers.
- `vi.runAllTimers()` runs until no timer is left. An active `setInterval` makes it abort with an error; use `vi.runOnlyPendingTimers()`.
- `vi.setSystemTime(date)` alone mocks only the date. `vi.useRealTimers()` restores it too.

**Correct (Testing Library needs a clock that moves):**

```typescript
it('closes the menu after a delay', async () => {
  // Without shouldAdvanceTime, user events and findBy* never settle
  vi.useFakeTimers({ shouldAdvanceTime: true })
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
  render(<Counter />)

  await user.click(screen.getByRole('button'))
  expect(await screen.findByText('Count: 1')).toBeInTheDocument()
})
```

Reference: [Vitest timers](https://vitest.dev/guide/mocking/timers)
