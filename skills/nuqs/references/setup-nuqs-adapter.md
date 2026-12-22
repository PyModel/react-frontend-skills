---
title: Wrap App with NuqsAdapter
impact: CRITICAL
impactDescription: without an adapter every nuqs hook throws
tags: setup, NuqsAdapter, provider, app-router, pages-router
---

## Wrap App with NuqsAdapter

The hooks reach the router through the `NuqsAdapter` provider. Mount it once, at the root of the app.

**Incorrect (hooks throw `nuqs requires an adapter to work with your framework`, NUQS-404):**

```tsx
// app/layout.tsx
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
```

**Correct (App Router):**

```tsx
// app/layout.tsx
import { NuqsAdapter } from 'nuqs/adapters/next/app'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <NuqsAdapter>{children}</NuqsAdapter>
      </body>
    </html>
  )
}
```

**Correct (Pages Router):**

```tsx
// pages/_app.tsx
import type { AppProps } from 'next/app'
import { NuqsAdapter } from 'nuqs/adapters/next/pages'

export default function MyApp({ Component, pageProps }: AppProps) {
  return (
    <NuqsAdapter>
      <Component {...pageProps} />
    </NuqsAdapter>
  )
}
```

An app with both routers can use `nuqs/adapters/next` in both files. For other frameworks, see [advanced-framework-adapters](advanced-framework-adapters.md).

Reference: [nuqs Adapters](https://nuqs.dev/docs/adapters)
