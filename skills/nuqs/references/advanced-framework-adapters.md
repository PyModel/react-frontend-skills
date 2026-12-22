---
title: Use Framework-Specific Adapters
impact: LOW
impactDescription: connects the hooks to the router that the app uses
tags: advanced, adapters, react-router, tanstack-router, vite, frameworks
---

## Use Framework-Specific Adapters

Outside Next.js, import `NuqsAdapter` from the entry point of your router. For Next.js, see [setup-nuqs-adapter](setup-nuqs-adapter.md).

| Router | Import path |
|--------|-------------|
| React Router v8 | `nuqs/adapters/react-router/v8` |
| React Router v7 | `nuqs/adapters/react-router/v7` |
| No router (Vite, server-rendered islands) | `nuqs/adapters/react` |
| TanStack Router (experimental) | `nuqs/adapters/tanstack-router` |

**Incorrect (the unversioned path is the deprecated React Router v6 adapter):**

```tsx
// app/root.tsx
import { NuqsAdapter } from 'nuqs/adapters/react-router'
import { Outlet } from 'react-router'

export default function App() {
  return (
    <NuqsAdapter>
      <Outlet />
    </NuqsAdapter>
  )
}
```

**Correct (the path names the installed major version):**

```tsx
// app/root.tsx
import { NuqsAdapter } from 'nuqs/adapters/react-router/v8'
import { Outlet } from 'react-router'

export default function App() {
  return (
    <NuqsAdapter>
      <Outlet />
    </NuqsAdapter>
  )
}
```

**React without a router:**

```tsx
// src/main.tsx
import { NuqsAdapter } from 'nuqs/adapters/react'
import { createRoot } from 'react-dom/client'

createRoot(document.getElementById('root')!).render(
  <NuqsAdapter>
    <App />
  </NuqsAdapter>
)
```

This adapter has no server to notify, so `shallow: false` has no effect, unless you set `fullPageNavigationOnShallowFalseUpdates` to reload the page. If the server renders the first HTML (Astro, Hono), pass the query string of the request as `serverSearch`. Without it, the server renders the defaults.

In a TanStack Router app, prefer the router's own typed search params. Use the adapter for shared components that already depend on nuqs.

Reference: [nuqs Adapters](https://nuqs.dev/docs/adapters)
