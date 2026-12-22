---
title: Define Happy Path Handlers as Baseline
impact: HIGH
impactDescription: gives every test the same successful API, so an error state is always an explicit override
tags: handler, structure, happy-path, baseline, organization
---

## Define Happy Path Handlers as Baseline

Define success-state handlers in a central `handlers.ts` file as your baseline. This establishes a reliable foundation that runtime overrides can modify for error scenarios, keeping test-specific edge cases separate from normal behavior.

**Incorrect (only the first handler ever answers):**

```typescript
// mocks/handlers.ts
export const handlers = [
  http.get('/user', () => HttpResponse.json({ name: 'John' })),
  http.get('/user', () => new HttpResponse(null, { status: 401 })),
  http.get('/user', () => new HttpResponse(null, { status: 500 })),
  http.get('/user', () => HttpResponse.error()),
  // The first match wins, so the error handlers below it are dead code
]
```

**Correct (happy path baseline with runtime overrides):**

```typescript
// mocks/handlers.ts - clean success states only
import { http, HttpResponse } from 'msw/http'

export const handlers = [
  http.get('/api/user', () => {
    return HttpResponse.json({ id: '1', name: 'John Maverick' })
  }),
  http.post<never, { email: string }>('/api/login', async ({ request }) => {
    const { email } = await request.json()
    return HttpResponse.json({ token: 'mock-jwt-token', email })
  }),
]
```

```typescript
// user.test.tsx - override for specific scenarios
import { http, HttpResponse } from 'msw/http'
import { server } from '../mocks/node'

it('asks the user to sign in when the session has expired', async () => {
  server.use(
    http.get('/api/user', () => {
      return new HttpResponse(null, { status: 401 })
    })
  )
  render(<UserProfile />)
  expect(await screen.findByText('Please sign in')).toBeInTheDocument()
})
```

An override lasts until `server.resetHandlers()` (see [test-reset-handlers](test-reset-handlers.md)).

Reference: [Structuring Handlers](https://mswjs.io/guides/best-practices/structuring-handlers)
