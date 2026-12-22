---
title: Always Pair Suspense with Error Boundaries
impact: HIGH
impactDescription: prevents a failed query from unmounting the app
tags: suspense, error-boundary, QueryErrorResetBoundary, errors
---

## Always Pair Suspense with Error Boundaries

A Suspense query throws its error during render when it has no data to show. Without an Error Boundary, React unmounts the whole root. Wrap every Suspense boundary with an Error Boundary, and reset the query together with the boundary.

**Incorrect (a failed query unmounts the whole app):**

```tsx
function App() {
  return (
    <Suspense fallback={<Skeleton />}>
      <UserProfile userId="123" />
    </Suspense>
  )
}
```

**Correct (the boundary catches the error, and Try again sends a new request):**

```tsx
import { QueryErrorResetBoundary } from '@tanstack/react-query'
import { ErrorBoundary, type FallbackProps } from 'react-error-boundary'

function ErrorFallback({ error, resetErrorBoundary }: FallbackProps) {
  return (
    <div role="alert">
      <p>Something went wrong: {error instanceof Error ? error.message : 'Unknown error'}</p>
      <button onClick={resetErrorBoundary}>Try again</button>
    </div>
  )
}

function App() {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <ErrorBoundary FallbackComponent={ErrorFallback} onReset={reset}>
          <Suspense fallback={<Skeleton />}>
            <UserProfile userId="123" />
          </Suspense>
        </ErrorBoundary>
      )}
    </QueryErrorResetBoundary>
  )
}
```

Without `onReset={reset}`, a retry or a remount throws the cached error again and sends no request. Do not use `queryClient.clear()` for this: it deletes every query and mutation in the app.

**Granular error boundaries:**

```tsx
import { useQueryErrorResetBoundary } from '@tanstack/react-query'
import { ErrorBoundary } from 'react-error-boundary'

function Widget({ children }: { children: ReactNode }) {
  const { reset } = useQueryErrorResetBoundary()
  return (
    <ErrorBoundary FallbackComponent={ErrorFallback} onReset={reset}>
      <Suspense fallback={<WidgetSkeleton />}>{children}</Suspense>
    </ErrorBoundary>
  )
}

function Dashboard() {
  return (
    <div className="grid grid-cols-2 gap-4">
      {/* One widget failing doesn't break the other */}
      <Widget><RevenueWidget /></Widget>
      <Widget><UsersWidget /></Widget>
    </div>
  )
}
```

Reference: [Suspense](https://tanstack.com/query/latest/docs/framework/react/guides/suspense)
