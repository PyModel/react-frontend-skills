---
title: Enable Streaming with Nested Suspense
impact: MEDIUM-HIGH
impactDescription: ready content shows while slow content still loads
tags: rsc, streaming, suspense, progressive
---

## Enable Streaming with Nested Suspense

Use multiple Suspense boundaries to stream HTML progressively. The server sends everything outside the pending boundaries first, with a fallback in place of each pending one.

**Incorrect (one boundary hides ready content behind the slowest part):**

```typescript
export default function Page() {
  return (
    <Suspense fallback={<FullPageSpinner />}>
      <FastHeader />      {/* Ready in 50ms */}
      <SlowAnalytics />   {/* Takes 2000ms */}
      <FastFooter />      {/* Ready in 50ms */}
    </Suspense>
  )
}
// Only the spinner appears until SlowAnalytics completes
```

**Correct (granular Suspense for streaming):**

```typescript
export default function Page() {
  return (
    <>
      {/* No Suspense - renders immediately */}
      <StaticNav />

      <Suspense fallback={<HeaderSkeleton />}>
        <FastHeader />
      </Suspense>

      <main>
        <Suspense fallback={<ContentSkeleton />}>
          <MainContent />
        </Suspense>

        <Suspense fallback={<AnalyticsSkeleton />}>
          <SlowAnalytics />
        </Suspense>
      </main>

      {/* Static footer - no Suspense needed */}
      <StaticFooter />
    </>
  )
}
// The first response has StaticNav, StaticFooter, and the three skeletons
// Each section replaces its skeleton when its data is ready
```

**Notes:**
- An `await` in `Page` itself holds back everything that `Page` renders. Move it into a component inside a boundary.
- React reveals boundaries that become ready close together in one step, so do not depend on an exact order.
- Do not wrap every component. Put parts that must appear together in one boundary.

Reference: [Suspense](https://react.dev/reference/react/Suspense#revealing-nested-content-as-it-loads)
