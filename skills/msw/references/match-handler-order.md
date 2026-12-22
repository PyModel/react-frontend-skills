---
title: Order Handlers from Specific to General
impact: MEDIUM-HIGH
impactDescription: the first handler that returns a response wins, so a broad pattern above a narrow one hides it
tags: match, order, priority, specific, general
---

## Order Handlers from Specific to General

MSW runs matching handlers from first to last and stops at the first one that returns a response. Put a narrow path above a broader one that also matches it.

**Incorrect (`:id` matches "me", so the second handler never runs):**

```typescript
export const handlers = [
  http.get('/api/user/:id', ({ params }) => {
    return HttpResponse.json({ id: params.id, name: 'John' })
  }),
  http.get('/api/user/me', () => {
    return HttpResponse.json({ id: '1', name: 'Current user' })
  }),
]
```

**Correct (specific before general):**

```typescript
import { http, HttpResponse } from 'msw/http'

export const handlers = [
  http.get('/api/user/me', () => {
    return HttpResponse.json({ id: '1', name: 'Current user' })
  }),
  http.get('/api/user/:id', ({ params }) => {
    return HttpResponse.json({ id: params.id, name: 'John' })
  }),
]
```

**Runtime handlers come first:**

```typescript
const server = setupServer(
  http.get('/api/user', () => HttpResponse.json({ name: 'John' }))
)

// Prepended to the list: GET /api/user now answers { name: 'Jane' }
server.use(
  http.get('/api/user', () => HttpResponse.json({ name: 'Jane' }))
)
```

- A handler that returns nothing does not stop the lookup, but the request then counts as handled (see [debug-request-logging](debug-request-logging.md)).
- Do not add a catch-all handler that answers 404. It hides missing mocks from `onUnhandledFrame: 'error'` (see [setup-unhandled-requests](setup-unhandled-requests.md)).

Reference: [Default behaviors: handler order](https://mswjs.io/docs/defaults#handler-order-sensitivity)
