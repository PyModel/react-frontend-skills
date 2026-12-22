---
title: Load Third-Party Scripts Efficiently
impact: LOW-MEDIUM
impactDescription: third-party code no longer delays the first render
tags: client, scripts, third-party, performance
---

## Load Third-Party Scripts Efficiently

Load third-party scripts with `next/script` and choose when each one runs. A plain synchronous `<script src>` stops HTML parsing until the file has downloaded and run.

**Incorrect (blocking script in head):**

```typescript
// app/layout.tsx
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <script src="https://analytics.example.com/script.js" />
        {/* Blocks rendering until script loads */}
      </head>
      <body>{children}</body>
    </html>
  )
}
```

**Correct (next/script with strategy):**

```typescript
// app/layout.tsx
import Script from 'next/script'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}

        {/* Analytics - load after page is interactive */}
        <Script
          src="https://analytics.example.com/script.js"
          strategy="afterInteractive"
        />

        {/* Chat widget - load when idle */}
        <Script
          src="https://chat.example.com/widget.js"
          strategy="lazyOnload"
        />

        {/* Rare critical bootstrap that must run before hydration */}
        <Script id="consent-bootstrap" strategy="beforeInteractive">
          {`window.consentConfig = { region: 'auto' };`}
        </Script>
      </body>
    </html>
  )
}
```

**Strategy guide:**
- `beforeInteractive`: critical scripts for the whole site; allowed only in the root layout
- `afterInteractive` (default): analytics, tag managers
- `lazyOnload`: chat widgets, social buttons
- `worker`: does not work in the App Router

Load a script in the layout or page that needs it, not always in the root layout. An inline script needs an `id`. `onLoad`, `onReady` and `onError` work only in Client Components.

Reference: [Script](https://nextjs.org/docs/app/api-reference/components/script)
