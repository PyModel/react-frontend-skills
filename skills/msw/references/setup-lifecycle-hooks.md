---
title: Configure Server Lifecycle in Test Setup
impact: CRITICAL
impactDescription: starts interception before the first request and stops handler overrides leaking between tests
tags: setup, lifecycle, vitest, beforeAll, afterEach
---

## Configure Server Lifecycle in Test Setup

Start the server, reset its handlers between tests and close it from one test setup file. Without `listen()` nothing is intercepted, and without `resetHandlers()` an override from one test answers requests in the next.

**Incorrect (server never started, so the request reaches the real network):**

```typescript
// user.test.ts
import { server } from './mocks/node'

it('fetches user', async () => {
  const response = await fetch('https://api.example.com/user')
  expect(await response.json()).toEqual({ name: 'John' })
})
```

**Correct (one setup file, listed in `setupFiles` of the Vitest config):**

```typescript
// vitest.setup.ts
import { beforeAll, afterEach, afterAll } from 'vitest'
import { server } from './mocks/node'

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))

// Drops handlers added with server.use()
afterEach(() => server.resetHandlers())

afterAll(() => server.close())
```

**Notes:**

- `server.listen()` is synchronous. Calling it while the server already listens throws, so keep it in one place.
- `onUnhandledFrame: 'error'` is explained in [setup-unhandled-requests](setup-unhandled-requests.md).
- Tests that run in a browser use `setupWorker` instead (see [advanced-vitest-browser](advanced-vitest-browser.md)).

Reference: [MSW Node.js integration](https://mswjs.io/guides/integrations/node)
