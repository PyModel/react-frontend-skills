---
title: Handle Server Component Errors Gracefully
impact: MEDIUM
impactDescription: one failed section shows its own fallback instead of replacing the route
tags: server, error-handling, error-boundary, resilience
---

## Handle Server Component Errors Gracefully

Put an error boundary around each section that can fail on its own. Create it with `catchError` from `next/error`: its `retry()` fetches the Server Component again, and `redirect()` and `notFound()` pass through it. A generic React error boundary swallows those two and shows its fallback.

**Incorrect (one failed request replaces the whole route with the error UI):**

```tsx
// app/dashboard/page.tsx
export default function DashboardPage() {
  return (
    <>
      <Header />
      <Suspense fallback={<AnalyticsSkeleton />}>
        <Analytics /> {/* throws: Header disappears too */}
      </Suspense>
    </>
  )
}
```

**Correct (the boundary limits the failure to its section):**

```tsx
// app/dashboard/section-boundary.tsx
'use client'

import { catchError, type ErrorInfo } from 'next/error'

function SectionError({ title }: { title: string }, { retry }: ErrorInfo) {
  return (
    <div role="alert">
      <p>{title} could not be loaded.</p>
      <button onClick={() => retry()}>Try again</button>
    </div>
  )
}

export const SectionBoundary = catchError(SectionError)

// app/dashboard/page.tsx
export default function DashboardPage() {
  return (
    <>
      <Header />
      <SectionBoundary title="Analytics">
        <Suspense fallback={<AnalyticsSkeleton />}>
          <Analytics />
        </Suspense>
      </SectionBoundary>
    </>
  )
}
```

**Expected failures need no boundary. Catch around the request, not around the JSX:**

```tsx
import { unstable_rethrow } from 'next/navigation'

async function Analytics() {
  let data
  try {
    data = await fetchAnalytics()
  } catch (error) {
    unstable_rethrow(error) // lets notFound(), redirect() and request-time APIs through
    console.error(error) // a caught error is not logged for you
    return <AnalyticsUnavailable />
  }
  return <AnalyticsChart data={data} />
}
```

For a whole route segment, use `error.tsx` (see [stream-error-tsx](stream-error-tsx.md)).

Reference: [catchError](https://nextjs.org/docs/app/api-reference/functions/catchError)
