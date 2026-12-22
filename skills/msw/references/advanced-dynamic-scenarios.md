---
title: Switch Scenarios with Handler Overrides
impact: MEDIUM
impactDescription: shows an error or premium state in development from the page URL, without editing handlers
tags: advanced, dynamic, scenarios, state, runtime
---

## Switch Scenarios with Handler Overrides

Describe each scenario as a list of handlers that goes in front of the baseline. In development, pick one from the page's query string. In tests, apply the same list with `server.use()`, which `resetHandlers()` undoes.

**Incorrect (a module-level flag survives resetHandlers() and leaks into the next test):**

```typescript
let currentScenario: 'default' | 'error' = 'default'
export const setScenario = (next: typeof currentScenario) => {
  currentScenario = next
}

export const handlers = [
  http.get('/api/user', () => {
    if (currentScenario === 'error') return new HttpResponse(null, { status: 503 })
    return HttpResponse.json({ name: 'John', plan: 'free' })
  }),
]
```

**Correct (scenarios are handler lists, chosen at worker setup):**

```typescript
// mocks/scenarios.ts
import type { RequestHandler } from 'msw'
import { http, HttpResponse } from 'msw/http'

export const scenarios: Record<string, RequestHandler[]> = {
  premium: [http.get('/api/user', () => HttpResponse.json({ name: 'John', plan: 'premium' }))],
  error: [http.get('/api/user', () => new HttpResponse(null, { status: 503 }))],
}

// mocks/browser.ts - open /dashboard?scenario=error
import { setupWorker } from 'msw/browser'
import { handlers } from './handlers'

const scenario = new URLSearchParams(window.location.search).get('scenario') ?? ''

export const worker = setupWorker(...(scenarios[scenario] ?? []), ...handlers)
```

**Correct (the same list in a test):**

```typescript
import { scenarios } from '../mocks/scenarios'

it('offers premium features to premium users', async () => {
  server.use(...scenarios.premium)
  render(<Dashboard />)
  expect(await screen.findByText('Premium features')).toBeInTheDocument()
})
```

**When NOT to use this pattern:**
- A state that one test needs: write the override in that test

Reference: [Dynamic mock scenarios](https://mswjs.io/guides/best-practices/dynamic-mock-scenarios)
