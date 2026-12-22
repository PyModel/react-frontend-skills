---
title: Defer Non-Critical Third-Party Libraries
impact: MEDIUM
impactDescription: loads after hydration
tags: bundle, third-party, analytics, defer
---

## Defer Non-Critical Third-Party Libraries

Users do not wait for analytics, so load it after hydration. Do not defer error tracking, or you lose early errors: start it in `instrumentation-client.ts`, which runs before hydration.

**Incorrect (analytics code is in the initial bundle):**

```tsx
import { Analytics } from '@vercel/analytics/next'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
```

**Correct (loads after hydration):**

```tsx
// app/deferred-analytics.tsx
'use client'

import dynamic from 'next/dynamic'

export const DeferredAnalytics = dynamic(
  () => import('@vercel/analytics/next').then(m => m.Analytics),
  { ssr: false }
)
```

```tsx
// app/layout.tsx
import { DeferredAnalytics } from './deferred-analytics'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <DeferredAnalytics />
      </body>
    </html>
  )
}
```

The root layout is a Server Component, and Next.js rejects `ssr: false` there. Keep the `dynamic()` call in a `'use client'` file.
