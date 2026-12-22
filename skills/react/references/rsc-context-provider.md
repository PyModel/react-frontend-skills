---
title: Render Context Providers in Server Components
impact: LOW-MEDIUM
impactDescription: removes provider-wrapper components from the client tree
tags: react, rsc, context, server-components
---

## Render Context Providers in Server Components

Since React 19.3, a Server Component can render a context from a `'use client'` module directly and pass a serializable value to client consumers. You need no "Providers" wrapper component when its only job is to forward a value.

**Incorrect (client wrapper just to hold a provider):**

```tsx
// providers.tsx — 'use client' component whose only job
// is hosting the provider
'use client'
import { ThemeContext } from './theme-context'

export function Providers({ theme, children }: { theme: Theme; children: ReactNode }) {
  return <ThemeContext value={theme}>{children}</ThemeContext>
}

// app/layout.tsx
import { Providers } from './providers'

export default async function Layout({ children }: { children: ReactNode }) {
  const theme = await getTheme()
  return <Providers theme={theme}>{children}</Providers>
}
```

**Correct (render the provider directly in the Server Component):**

```tsx
// app/layout.tsx (Server Component)
import { ThemeContext } from './theme-context' // 'use client' module

export default async function Layout({ children }: { children: ReactNode }) {
  const theme = await getTheme()
  return <ThemeContext value={theme}>{children}</ThemeContext>
}
```

**Notes:**

- `createContext` must stay in a `'use client'` module, and the value must be serializable. Keep a wrapper component when the provider owns state or passes functions.
- Server Components cannot *read* context: neither `useContext` nor `use(context)` works there.
- Children passed through the provider are still rendered on the server as usual.

Reference: [React 19.3](https://react.dev/blog/2026/09/09/react-19-3)
