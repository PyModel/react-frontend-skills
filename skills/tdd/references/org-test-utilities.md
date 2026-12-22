---
title: Extract Reusable Test Utilities
impact: MEDIUM
impactDescription: a change of a provider or a login is made in one helper
tags: org, utilities, helpers, render, reusability
---

## Extract Reusable Test Utilities

Move steps that say nothing about the behavior into a helper: providers, login, creating a client. Keep the action and the assertions in the test. In tests, a little repetition is better than a helper that hides what happens.

**Incorrect (the helper does everything, and the test says nothing):**

```typescript
import { it } from 'vitest'

it('shows the profile', async () => {
  await renderAndCheckProfile('Alice', true, false)
})
```

**Correct (the helper hides only the wiring):**

```typescript
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import type { ReactElement } from 'react'
import { expect, it } from 'vitest'

function renderWithClient(ui: ReactElement) {
  // A new client for each test, so no cached data stays
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(ui, {
    // As `wrapper`, so that `rerender` keeps the provider
    wrapper: ({ children }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>,
  })
}

it('shows the name of the user', async () => {
  renderWithClient(<UserProfile id="1" />)
  expect(await screen.findByRole('heading', { name: 'Alice' })).toBeInTheDocument()
})
```

A helper with boolean parameters is a sign that it does too much. Test a helper that has logic of its own.

Reference: [Software Engineering at Google: DAMP, not DRY](https://abseil.io/resources/swe-book/html/ch12.html), [Testing Library: custom render](https://testing-library.com/docs/react-testing-library/setup#custom-render)
