---
title: Use Feature-Level Error Boundaries
impact: MEDIUM-HIGH
impactDescription: an error in one feature does not remove the rest of the page
tags: fcomp, error-boundary, resilience, isolation
---

## Use Feature-Level Error Boundaries

React removes the whole tree up to the nearest error boundary when a component throws during rendering. Put one around each independent feature of a page, with a way to try again.

**Incorrect (an error in the messages replaces the page):**

```typescript
import { ErrorBoundary } from 'react-error-boundary'

export function App() {
  return (
    <ErrorBoundary fallback={<FullPageError />}>
      <RecentOrders />
      <Inbox />
    </ErrorBoundary>
  )
}
```

**Correct (each feature fails alone and can be retried):**

```typescript
import { QueryErrorResetBoundary } from '@tanstack/react-query'
import { ErrorBoundary } from 'react-error-boundary'

export function FeatureBoundary({ name, children }: { name: string; children: ReactNode }) {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <ErrorBoundary
          onReset={reset}
          onError={(error) => reportError(error)}
          fallbackRender={({ resetErrorBoundary }) => (
            <div role="alert">
              <p>{name} could not be loaded.</p>
              <button onClick={resetErrorBoundary}>Try again</button>
            </div>
          )}
        >
          {children}
        </ErrorBoundary>
      )}
    </QueryErrorResetBoundary>
  )
}

export function DashboardPage() {
  return (
    <>
      <FeatureBoundary name="Orders">
        <RecentOrders />
      </FeatureBoundary>
      <FeatureBoundary name="Messages">
        <Inbox />
      </FeatureBoundary>
    </>
  )
}
```

**What a boundary does not catch:** errors in event handlers, timers and promises. Handle these where they occur. An error in a form action or in the `startTransition` of `useTransition` does reach it. A query error reaches it only with `useSuspenseQuery` or with `throwOnError: (_error, query) => query.state.data === undefined`. Do not use `throwOnError: true`: a failed refetch then replaces good data with the fallback.

**In Next.js,** create `FeatureBoundary` with `catchError` from `next/error` instead. A generic boundary, such as the one above, also catches `redirect()` and `notFound()` and shows its fallback. See `server-error-handling` in the `nextjs` skill.

Keep a last boundary around the app. In Next.js, that is `error.tsx` for a route segment and `global-error.tsx` for the root layout.

Reference: [React - error boundaries](https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary) · [react-error-boundary](https://github.com/bvaughn/react-error-boundary) · [Next.js - catchError](https://nextjs.org/docs/app/api-reference/functions/catchError)
