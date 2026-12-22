---
title: Enable Debug Logging for Troubleshooting
impact: LOW-MEDIUM
impactDescription: shows each state change, queued update and URL write
tags: debug, logging, localStorage, troubleshooting, devtools
---

## Enable Debug Logging for Troubleshooting

nuqs can log state changes, queued updates and URL writes. The log messages are not in the main bundle, so logging needs two steps: import `nuqs/debug` and set a flag.

**Incorrect (the flag alone logs nothing):**

```javascript
// Browser DevTools console
localStorage.setItem('debug', 'nuqs')
```

**Correct (import the entry point, set the flag, reload the page):**

```tsx
// app/providers.tsx
'use client'

import 'nuqs/debug'
import { NuqsAdapter } from 'nuqs/adapters/next/app'

export function Providers({ children }: { children: React.ReactNode }) {
  return <NuqsAdapter>{children}</NuqsAdapter>
}
```

```javascript
// Browser DevTools console, then reload
localStorage.setItem('debug', 'nuqs')
// [nuq+ ...] lines come from hooks, [nuqs ...] lines from the queues and the adapter

// To stop
localStorage.removeItem('debug')
```

For server logs, import `nuqs/debug` in a server file such as the root layout and start the server with `DEBUG=nuqs`. Each message is also a `performance.mark`, so it shows in the browser's Performance panel. Remove the import when you finish.

Reference: [nuqs Debugging](https://nuqs.dev/docs/debugging)
