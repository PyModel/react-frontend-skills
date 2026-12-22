---
title: Use Error Boundaries with Suspense
impact: MEDIUM
impactDescription: graceful error recovery, isolated failures
tags: data, error-boundary, suspense, resilience
---

## Use Error Boundaries with Suspense

Pair Suspense boundaries with Error Boundaries to handle both loading and error states. Failed components don't crash the entire page.

**Incorrect (unhandled errors crash page):**

```typescript
function Dashboard() {
  return (
    <Suspense fallback={<Spinner />}>
      <Analytics />  {/* If this throws, React unmounts the whole root */}
      <Orders />
    </Suspense>
  )
}
```

**Correct (Error Boundary isolates failures):**

```typescript
import { ErrorBoundary } from 'react-error-boundary'

function Dashboard() {
  return (
    <div>
      <ErrorBoundary fallback={<AnalyticsError />}>
        <Suspense fallback={<AnalyticsSkeleton />}>
          <Analytics />
        </Suspense>
      </ErrorBoundary>

      <ErrorBoundary fallback={<OrdersError />}>
        <Suspense fallback={<OrdersSkeleton />}>
          <Orders />
        </Suspense>
      </ErrorBoundary>
    </div>
  )
}
// Analytics failure doesn't affect Orders
```

In Next.js, build the boundary with `catchError` from `next/error` (see the `nextjs` skill). A generic boundary also catches `redirect()` and `notFound()`.

**With retry capability (a Client Component, because it passes functions):**

```typescript
'use client'

import { Suspense } from 'react'
import { ErrorBoundary, getErrorMessage, type FallbackProps } from 'react-error-boundary'

function ErrorFallback({ error, resetErrorBoundary }: FallbackProps) {
  return (
    <div role="alert">
      <p>Something went wrong: {getErrorMessage(error)}</p>
      <button onClick={resetErrorBoundary}>Try again</button>
    </div>
  )
}

function Dashboard() {
  return (
    <ErrorBoundary
      FallbackComponent={ErrorFallback}
      onReset={() => {
        // Clear the failed request from its cache; otherwise the retry
        // reads the same rejected promise
      }}
    >
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent />
      </Suspense>
    </ErrorBoundary>
  )
}
```
