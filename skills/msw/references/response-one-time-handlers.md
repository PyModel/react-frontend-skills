---
title: Use One-Time Handlers for Sequential Scenarios
impact: HIGH
impactDescription: lets one endpoint fail first and succeed next, which retry and polling code needs
tags: response, once, one-time, sequential, retry
---

## Use One-Time Handlers for Sequential Scenarios

Use `{ once: true }` for a handler that answers one request and then steps aside for the next matching handler. Use a generator function when one endpoint walks through several states.

**Incorrect (the permanent override also fails the retry):**

```typescript
it('retries after failure', async () => {
  const user = userEvent.setup()
  server.use(
    http.get('/api/user', () => {
      return new HttpResponse(null, { status: 500 })
    })
  )

  render(<UserProfile />)

  await user.click(screen.getByRole('button', { name: 'Retry' }))
  expect(await screen.findByText('John')).toBeInTheDocument() // never appears
})
```

**Correct (one-time handler for first request):**

```typescript
import { http, HttpResponse } from 'msw/http'

it('retries after failure and succeeds', async () => {
  const user = userEvent.setup()
  server.use(
    http.get(
      '/api/user',
      () => {
        return new HttpResponse(null, { status: 500 })
      },
      { once: true }  // Only affects first request
    )
  )

  render(<UserProfile />)

  // First request fails
  expect(await screen.findByText('Error loading user')).toBeInTheDocument()

  // Retry succeeds (uses baseline happy-path handler)
  await user.click(screen.getByRole('button', { name: 'Retry' }))
  expect(await screen.findByText('John')).toBeInTheDocument()
})
```

**Correct (polling: one response per request, the last one repeats):**

```typescript
import { http, HttpResponse } from 'msw/http'

http.get('/api/order/1', function* () {
  yield HttpResponse.json({ status: 'pending' })
  yield HttpResponse.json({ status: 'processing' })
  return HttpResponse.json({ status: 'completed' })
})
```

- Several `{ once: true }` handlers in one `server.use()` call answer in list order.
- `server.restoreHandlers()` makes used one-time handlers answer again.
- `server.resetHandlers()` restarts a generator from its first response.
- A generator has one position per handler. With `/api/order/:id`, requests for different ids advance the same sequence.

**When NOT to use this pattern:**
- Single-state tests that don't involve retries or polling

Reference: [Network behavior overrides](https://mswjs.io/guides/best-practices/network-behavior-overrides), [Polling](https://mswjs.io/docs/http/mocking-responses/polling)
