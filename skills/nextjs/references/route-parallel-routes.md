---
title: Use Parallel Routes for Independent Content
impact: MEDIUM
impactDescription: each slot gets its own loading and error files and its own navigation state
tags: route, parallel-routes, slots, layout
---

## Use Parallel Routes for Independent Content

Parallel routes render several pages in one layout through named slots (`@analytics`). Use them when a section needs its own `loading.tsx`, `error.tsx` or its own sub-navigation, or for modals (see [route-intercepting-routes](route-intercepting-routes.md)). To stream sections of one page independently, `<Suspense>` is enough and needs no slots.

**Incorrect (one failed or slow section affects the whole page):**

```tsx
// app/dashboard/page.tsx
export default async function DashboardPage() {
  const analytics = await fetchAnalytics()
  const notifications = await fetchNotifications()

  return (
    <div className="grid grid-cols-2">
      <Analytics data={analytics} />
      <Notifications data={notifications} />
    </div>
  )
}
```

**Correct (each slot loads and fails on its own):**

```text
app/dashboard/
├── layout.tsx
├── page.tsx              # the implicit children slot
├── default.tsx
├── @analytics/
│   ├── page.tsx
│   ├── loading.tsx
│   ├── error.tsx
│   └── default.tsx
└── @notifications/
    ├── page.tsx
    ├── loading.tsx
    ├── error.tsx         # without it, an error here replaces the whole page
    └── default.tsx
```

```tsx
// app/dashboard/layout.tsx
export default function DashboardLayout({
  children,
  analytics,
  notifications,
}: {
  children: React.ReactNode
  analytics: React.ReactNode
  notifications: React.ReactNode
}) {
  return (
    <>
      {children}
      <div className="grid grid-cols-2">
        {analytics}
        {notifications}
      </div>
    </>
  )
}

// app/dashboard/@analytics/default.tsx
export default function Default() {
  return null
}
```

**Give every slot a `default.tsx`.** On a hard navigation Next.js renders it for a slot that does not match the URL, for example at `/dashboard/settings`. Once the segment has such a child route, a named slot without `default.tsx` fails the build. A missing `default.tsx` for `children` gives a 404 instead. Return `null` to render nothing, or call `notFound()`.

Reference: [Parallel Routes](https://nextjs.org/docs/app/api-reference/file-conventions/parallel-routes)
