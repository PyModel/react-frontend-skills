---
title: Give Each Test a Fresh Client Cache
impact: HIGH
impactDescription: a cached response from an earlier test hides the handler of the current one
tags: test, cache, swr, react-query, tanstack-query, apollo, isolation
---

## Give Each Test a Fresh Client Cache

TanStack Query, SWR and Apollo Client cache responses outside your components. Create the cache per test. MSW cannot help here: a request that the cache answers never reaches a handler.

**Incorrect (the second test renders the first test's response):**

```typescript
const queryClient = new QueryClient()
const renderApp = () =>
  render(
    <QueryClientProvider client={queryClient}>
      <UserProfile />
    </QueryClientProvider>
  )

it('displays the user', async () => {
  renderApp()
  expect(await screen.findByText('John')).toBeInTheDocument()
})

it('displays another user', async () => {
  server.use(http.get('/api/user', () => HttpResponse.json({ name: 'Jane' })))
  renderApp()
  // 'John' is still in the cache
  expect(await screen.findByText('Jane')).toBeInTheDocument()
})
```

**Correct (TanStack Query: a client per render):**

```typescript
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactElement } from 'react'

export function renderWithClient(ui: ReactElement) {
  // Without retry: false, an error test waits for three retries with backoff
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>)
}
```

**Correct (SWR: a cache provider per render):**

```typescript
import type { ReactElement } from 'react'
import { SWRConfig } from 'swr'

export function renderWithSWR(ui: ReactElement) {
  return render(<SWRConfig value={{ provider: () => new Map() }}>{ui}</SWRConfig>)
}
```

**Correct (Apollo Client: a client per render):**

```typescript
import { ApolloClient, HttpLink, InMemoryCache } from '@apollo/client'
import { ApolloProvider } from '@apollo/client/react'
import type { ReactElement } from 'react'

export function renderWithApollo(ui: ReactElement) {
  const client = new ApolloClient({
    link: new HttpLink({ uri: 'https://api.example.com/graphql' }),
    cache: new InMemoryCache(),
  })
  return render(<ApolloProvider client={client}>{ui}</ApolloProvider>)
}
```

SWR 2 has no `cache` export, so `cache.clear()` from older examples fails.

Reference: [MSW debugging runbook](https://mswjs.io/docs/runbook), [SWR cache](https://swr.vercel.app/docs/advanced/cache)
