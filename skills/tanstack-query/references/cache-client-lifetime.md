---
title: Create One QueryClient per App and per Server Request
impact: CRITICAL
impactDescription: prevents split caches and data leaks between users
tags: cache, QueryClient, provider, ssr
---

## Create One QueryClient per App and per Server Request

The cache lives in the `QueryClient`. A client that you create during render is replaced on the next render: mounted queries keep the old one, new components start from an empty cache, and invalidation misses what is on the screen. A module-level client on a server is shared by all requests, so one user can receive the data of another.

**Incorrect (each render of App replaces the cache):**

```tsx
function App() {
  const queryClient = new QueryClient()
  return (
    <QueryClientProvider client={queryClient}>
      <Home />
    </QueryClientProvider>
  )
}
```

**Correct (browser-only app: one client for the page):**

```tsx
const queryClient = new QueryClient()

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Home />
    </QueryClientProvider>
  )
}
```

**Correct (server-rendered app: a new client per request, one client in the browser):**

```tsx
'use client'

import { environmentManager, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'

const makeQueryClient = () =>
  new QueryClient({ defaultOptions: { queries: { staleTime: 60 * 1000 } } })

let browserQueryClient: QueryClient | undefined

function getQueryClient() {
  if (environmentManager.isServer()) return makeQueryClient()
  // Not useState: React discards state when the first render suspends without a boundary
  return (browserQueryClient ??= makeQueryClient())
}

export function Providers({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={getQueryClient()}>{children}</QueryClientProvider>
}
```

Reference: [Server Rendering & Hydration](https://tanstack.com/query/latest/docs/framework/react/guides/ssr)
