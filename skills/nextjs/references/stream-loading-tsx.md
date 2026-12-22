---
title: Use loading.tsx for Route-Level Loading States
impact: MEDIUM
impactDescription: shows that the navigation started before the data is ready
tags: stream, loading, skeleton, navigation
---

## Use loading.tsx for Route-Level Loading States

Create `loading.tsx` when a page has nothing useful to show before its data arrives. Next.js wraps the page and everything below it in `<Suspense>` with this component as the fallback, and prefetches that fallback. If parts of the page can render without the data, use `<Suspense>` inside the page instead (see [stream-suspense-boundaries](stream-suspense-boundaries.md)): `loading.tsx` replaces the whole page.

**Incorrect (no loading state):**

```text
app/dashboard/
└── page.tsx
# The old page stays until the data is ready, with no sign that the click worked.
# With Cache Components, next build rejects the page.
```

**Correct (loading.tsx for instant feedback):**

```text
app/dashboard/
├── loading.tsx
└── page.tsx
```

```typescript
// app/dashboard/loading.tsx
export default function DashboardLoading() {
  return (
    <div className="animate-pulse">
      <div className="h-8 bg-gray-200 rounded w-1/4 mb-4" />
      <div className="grid grid-cols-3 gap-4">
        <div className="h-32 bg-gray-200 rounded" />
        <div className="h-32 bg-gray-200 rounded" />
        <div className="h-32 bg-gray-200 rounded" />
      </div>
    </div>
  )
}

// app/dashboard/page.tsx
export default async function DashboardPage() {
  const data = await fetchDashboardData()
  return <Dashboard data={data} />
}
```

`loading.tsx` does not cover the `layout.tsx` of its own segment. Wrap request data in that layout in its own `<Suspense>`.

A nested segment can have its own fallback:

```text
app/dashboard/
├── loading.tsx          # Dashboard skeleton
├── page.tsx
└── analytics/
    ├── loading.tsx      # Analytics-specific skeleton
    └── page.tsx
```

Reference: [loading.js](https://nextjs.org/docs/app/api-reference/file-conventions/loading)
