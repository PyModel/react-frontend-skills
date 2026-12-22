---
title: Share Handlers Across Environments
impact: MEDIUM
impactDescription: one description of the API for development and tests, so the two cannot drift apart
tags: handler, reuse, environment, browser, node, integration
---

## Share Handlers Across Environments

Define handlers once and reuse them across browser (development) and Node.js (testing) environments. This ensures mock behavior is consistent and prevents drift between development and test mocks.

**Incorrect (two copies of one endpoint drift apart):**

```typescript
// mocks/browser-handlers.ts
export const browserHandlers = [
  http.get('/api/user', () => HttpResponse.json({ name: 'Dev User' })),
]

// mocks/test-handlers.ts
export const testHandlers = [
  http.get('/api/user', () => HttpResponse.json({ fullName: 'Test User' })),
]
// Tests pass against a response shape that development never sees
```

**Correct (shared handlers, environment-specific setup):**

```typescript
// mocks/handlers.ts - single source of truth
import { http, HttpResponse } from 'msw/http'

export const handlers = [
  http.get('/api/user', () => {
    return HttpResponse.json({ id: '1', name: 'John Maverick' })
  }),
  http.get('/api/posts', () => {
    return HttpResponse.json([
      { id: '1', title: 'First Post' },
      { id: '2', title: 'Second Post' },
    ])
  }),
]
```

```typescript
// mocks/browser.ts - browser setup
import { setupWorker } from 'msw/browser'
import { handlers } from './handlers'

export const worker = setupWorker(...handlers)
```

```typescript
// mocks/node.ts - Node.js setup
import { setupServer } from 'msw/node'
import { handlers } from './handlers'

export const server = setupServer(...handlers)
```

```typescript
// src/index.tsx - start the worker in development only, before the first render
import { createRoot } from 'react-dom/client'

async function enableMocking() {
  if (process.env.NODE_ENV !== 'development') {
    return
  }
  const { worker } = await import('./mocks/browser')
  return worker.start()
}

enableMocking().then(() => {
  createRoot(document.getElementById('root')!).render(<App />)
})
```

**Notes:**

- In a Vite app, use the plugin instead of the `src/index.tsx` code (see [setup-vite-plugin](setup-vite-plugin.md)).
- Keep `sse()` handlers in a browser-only list. Creating one throws where `EventSource` does not exist, which includes Node.js (see [response-streaming](response-streaming.md)).

Reference: [Browser integration](https://mswjs.io/guides/integrations/browser)
