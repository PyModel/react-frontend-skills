---
title: Add Delays Only for Timing Behavior Under Test
impact: HIGH
impactDescription: exercises loading, timeout, cancellation, and race behavior without slowing every test
tags: response, delay, async, loading, timing
---

## Add Delays Only for Timing Behavior Under Test

Keep baseline handlers deterministic and fast. Add `delay()` in the specific test or development scenario whose contract includes a loading state, timeout, cancellation, race, or hung request. A random global delay makes tests slower and less reproducible.

**Correct (deterministic baseline handlers):**

```typescript
import { http, HttpResponse } from 'msw/http'

export const handlers = [
  http.get('/api/user', () =>
    HttpResponse.json({ name: 'John' })
  ),
]
```

Override timing in the test that needs it:

```typescript
import { http, HttpResponse } from 'msw/http'
import { delay } from 'msw/utils/delay'

it('shows loading while the request is pending', async () => {
  server.use(
    http.get('/api/user', async () => {
      await delay(100)
      return HttpResponse.json({ name: 'John' })
    })
  )

  render(<UserProfile />)

  expect(screen.getByText('Loading…')).toBeInTheDocument()
  expect(await screen.findByText('John')).toBeInTheDocument()
})
```

**Delay modes:**

```typescript
// Explicit, reproducible delay - use this when a test needs visible pending time
await delay(200)

// 'real' / bare delay(): randomized 100-400ms in the browser,
// but a fixed 5ms under Node, so it will not make a loading state observable there
await delay('real')

// Infinite delay - simulates a hung request. Under Node this is setTimeout's
// max int with .unref(), so it will not keep the process alive
await delay('infinite')
```

Use `delay('infinite')` only when the test controls cancellation or timeout.

**Incorrect (a global delay slows every test in the suite):**

```typescript
import { http } from 'msw/http'
import { delay } from 'msw/utils/delay'

export const handlers = [
  http.all('*', async () => {
    await delay(100)
    // No return = continue to the next matching handler
  }),

  http.get('/api/user', () => HttpResponse.json({ name: 'John' })),
]
```

In the test itself, wait for UI state and never for a duration (see [test-async-utilities](test-async-utilities.md)). Under fake timers, advance the clock to release a delayed response (see [test-fake-timers-config](test-fake-timers-config.md)).

Reference: [MSW delay API](https://mswjs.io/api/delay)
