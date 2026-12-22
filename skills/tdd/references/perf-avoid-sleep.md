---
title: Avoid Arbitrary Sleep Calls
impact: HIGH
impactDescription: a fixed delay is too long on a fast machine and too short on a busy one
tags: perf, async, sleep, waiting
---

## Avoid Arbitrary Sleep Calls

Wait for the result, not for time to pass. A wait for a condition ends as soon as the condition is true.

**Incorrect (always two seconds, and still flaky):**

```typescript
import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'

it('shows the user', async () => {
  render(<UserProfile id="1" />)
  await new Promise((resolve) => setTimeout(resolve, 2000))
  expect(screen.getByRole('heading', { name: 'Alice' })).toBeInTheDocument()
})
```

**Correct (an element, a condition, a promise):**

```typescript
import { render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'

it('shows the user', async () => {
  render(<UserProfile id="1" />)
  expect(await screen.findByRole('heading', { name: 'Alice' })).toBeInTheDocument()
})

it('sends the queued mail', async () => {
  queue.add({ to: 'a@example.com' })
  await vi.waitFor(async () => {
    expect(await countMails('a@example.com')).toBe(1)
  })
})

it('publishes a message', async () => {
  const { promise, resolve } = Promise.withResolvers<string>()
  subscribe(resolve)
  publish('hello')
  expect(await promise).toBe('hello')
})
```

When the delay is the behavior, as in a debounce, use fake timers and advance the time.

Reference: [Testing Library: async methods](https://testing-library.com/docs/dom-testing-library/api-async/), [Vitest vi.waitFor](https://vitest.dev/api/vi#vi-waitfor)
