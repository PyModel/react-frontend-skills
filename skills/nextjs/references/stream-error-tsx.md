---
title: Use error.tsx for Route-Level Error Boundaries
impact: MEDIUM
impactDescription: keeps the surrounding layout usable and lets the user retry
tags: stream, error, error-boundary, recovery
---

## Use error.tsx for Route-Level Error Boundaries

Create `error.tsx` to show a fallback for one route segment while the layouts above it stay interactive. Offer `retry()`, which fetches and renders the segment again. `reset()` only renders it again, so it cannot recover from a failed Server Component.

**Incorrect (without `error.tsx`, the error replaces the parent layouts too):**

```typescript
// app/dashboard/page.tsx
export default async function DashboardPage() {
  const data = await fetchData()  // If this throws, the nearest parent error UI replaces the page
  return <Dashboard data={data} />
}
```

**Correct (error.tsx catches and recovers):**

```typescript
// app/dashboard/error.tsx
'use client'  // Error components must be Client Components

import { useEffect } from 'react'

export default function DashboardError({
  error,
  retry,
}: {
  error: unknown // a Client Component can throw any value
  retry: () => void
}) {
  useEffect(() => {
    // Log to error reporting service
    console.error(error)
  }, [error])

  return (
    <div role="alert" className="p-4 bg-red-50 rounded">
      <h2>Something went wrong loading the dashboard</h2>
      <button
        onClick={() => retry()}
        className="mt-2 px-4 py-2 bg-red-600 text-white rounded"
      >
        Try again
      </button>
    </div>
  )
}
```

**Error boundary hierarchy:**

```text
app/
├── error.tsx           # Catches errors in all routes below the root layout
├── global-error.tsx    # Catches errors in the root layout; renders <html> and <body>
└── dashboard/
    ├── error.tsx       # Catches errors in dashboard routes only
    └── page.tsx
```

**Notes:**

- `error.tsx` does not catch errors in the `layout.tsx` of the same segment. Place `error.tsx` in the parent segment to catch them.
- In production, an error from a Server Component has a generic message. Use its `digest` to find the original in the server logs.
- For one section of a page, use `catchError` (see [server-error-handling](server-error-handling.md)).

Reference: [error.js](https://nextjs.org/docs/app/api-reference/file-conventions/error)
