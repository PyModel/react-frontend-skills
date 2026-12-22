---
title: Place Suspense Boundaries Strategically
impact: MEDIUM
impactDescription: controls which content waits for which query
tags: suspense, boundaries, loading, ux
---

## Place Suspense Boundaries Strategically

Suspense boundary placement determines loading granularity. Too high: the whole page waits for the slowest query. Too low: many spinners. Place boundaries at meaningful content sections.

**Incorrect (too high: the whole page waits for the slowest query):**

```tsx
function App() {
  return (
    <Suspense fallback={<FullPageSpinner />}>
      <Header />      {/* Fast static content waits for... */}
      <Sidebar />     {/* ...slow API call in... */}
      <MainContent /> {/* ...this component */}
      <Footer />
    </Suspense>
  )
}
// User sees only the spinner until the slowest query completes
```

**Incorrect (too low: every value has its own spinner):**

```tsx
function Dashboard() {
  return (
    <div>
      <Suspense fallback={<Spinner />}>
        <UserName />
      </Suspense>
      <Suspense fallback={<Spinner />}>
        <UserAvatar />
      </Suspense>
      <Suspense fallback={<Spinner />}>
        <UserStats />
      </Suspense>
    </div>
  )
}
```

**Correct (meaningful sections):**

```tsx
import { ErrorBoundary } from 'react-error-boundary'

function Dashboard() {
  return (
    <div>
      {/* Static header loads immediately */}
      <Header />

      {/* User section loads together */}
      <ErrorBoundary fallback={<UserError />}>
        <Suspense fallback={<UserSkeleton />}>
          <UserSection />
        </Suspense>
      </ErrorBoundary>

      {/* Stats section loads independently */}
      <ErrorBoundary fallback={<StatsError />}>
        <Suspense fallback={<StatsSkeleton />}>
          <StatsSection />
        </Suspense>
      </ErrorBoundary>

      {/* Static footer loads immediately */}
      <Footer />
    </div>
  )
}
```

**Nested boundaries for progressive loading (add error boundaries as above):**

```tsx
function ProjectPage() {
  return (
    <Suspense fallback={<ProjectSkeleton />}>
      <ProjectHeader /> {/* Loads first */}

      <Suspense fallback={<TasksSkeleton />}>
        <TasksList /> {/* Can load after header */}
      </Suspense>

      <Suspense fallback={<CommentsSkeleton />}>
        <ProjectComments /> {/* Can load last */}
      </Suspense>
    </Suspense>
  )
}
```
