---
title: Place Suspense Boundaries Strategically
impact: MEDIUM
impactDescription: the finished parts of a page appear while the slow parts load
tags: stream, suspense, loading, progressive
---

## Place Suspense Boundaries Strategically

Wrap slow components in Suspense to show meaningful content immediately. Place boundaries around content that fetches data independently.

**Incorrect (single Suspense for entire page):**

```typescript
// app/dashboard/page.tsx
import { Suspense } from 'react'

export default function DashboardPage() {
  return (
    <Suspense fallback={<FullPageLoader />}>
      <Dashboard />
    </Suspense>
  )
}
// One boundary is one unit: nothing appears until its slowest child is ready
```

**Correct (granular Suspense boundaries):**

```typescript
// app/dashboard/page.tsx
import { Suspense } from 'react'

export default function DashboardPage() {
  return (
    <div className="grid grid-cols-3 gap-4">
      {/* Fast content renders immediately */}
      <Header />

      {/* Each section loads independently */}
      <Suspense fallback={<StatsSkeleton />}>
        <StatsWidget />
      </Suspense>

      <Suspense fallback={<ChartSkeleton />}>
        <RevenueChart />
      </Suspense>

      <Suspense fallback={<TableSkeleton />}>
        <RecentOrders />
      </Suspense>
    </div>
  )
}
// Header is in the shell, widgets stream in as they load
```

**Guidelines for Suspense boundaries:**
- Give each independent section its own boundary
- Put components that must appear together in one boundary
- Make each fallback the size of its content (see [stream-skeleton-matching](stream-skeleton-matching.md))
- Place the boundary close to the data access, so more real content stays in the shell

Reference: [Suspense](https://react.dev/reference/react/Suspense) · [Streaming](https://nextjs.org/docs/app/guides/streaming)
