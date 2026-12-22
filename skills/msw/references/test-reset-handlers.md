---
title: Reset Handlers After Each Test
impact: HIGH
impactDescription: an override from one test stops answering requests in the next
tags: test, reset, isolation, afterEach, resetHandlers
---

## Reset Handlers After Each Test

Call `server.resetHandlers()` in `afterEach` to remove the handlers that a test added with `server.use()`. Without it, the override also answers the next tests in the file, and the result depends on test order.

**Incorrect (the first test's 500 also answers the second test):**

```typescript
// user.test.tsx
beforeAll(() => server.listen())
afterAll(() => server.close())

it('handles server error', async () => {
  server.use(
    http.get('/api/user', () => new HttpResponse(null, { status: 500 }))
  )
  render(<UserProfile />)
  expect(await screen.findByRole('alert')).toHaveTextContent('Error')
})

it('displays user name', async () => {
  // Fails: the override is still active
  render(<UserProfile />)
  expect(await screen.findByText('John')).toBeInTheDocument()
})
```

**Correct (reset in afterEach):**

```typescript
// vitest.setup.ts
import { server } from './mocks/node'

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())
```

- `resetHandlers()` returns to the list given to `setupServer()`. It also restarts generator resolvers.
- `resetHandlers(...next)` replaces that initial list for good. Do not pass overrides to it.
- `resetHandlers()` does not remove `server.events` listeners. Use `server.events.removeAllListeners()`.

**When NOT to use this pattern:**
- Concurrent tests need `server.boundary()` (see [test-concurrent-boundary](test-concurrent-boundary.md))

Reference: [Network Behavior Overrides](https://mswjs.io/guides/best-practices/network-behavior-overrides)
