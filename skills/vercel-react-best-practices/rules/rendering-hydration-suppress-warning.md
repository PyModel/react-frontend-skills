---
title: Suppress Expected Hydration Mismatches
impact: LOW-MEDIUM
impactDescription: avoids noisy hydration warnings for known differences
tags: rendering, hydration, ssr, nextjs
---

## Suppress Expected Hydration Mismatches

In SSR frameworks (e.g., Next.js), some values are intentionally different on server vs client (locale and time zone formatting). For these *expected* mismatches, wrap the dynamic text in an element with `suppressHydrationWarning` to prevent noisy warnings. Do not use this to hide real bugs. Don’t overuse it.

React does not correct the text of such an element: the server value stays on the page until the text changes in a later render. If users must see the local value, render it only in the browser: call `use(browser())` from `react-dom` in a component below `<Suspense>`.

Pass the date in. With Cache Components in Next.js, `new Date()` in a Client Component outside `<Suspense>` fails the build, also with `suppressHydrationWarning`.

**Incorrect (known mismatch warnings):**

```tsx
function Timestamp({ date }: { date: Date }) {
  return <span>{date.toLocaleString()}</span>
}
```

**Correct (suppress expected mismatch only):**

```tsx
function Timestamp({ date }: { date: Date }) {
  return (
    <span suppressHydrationWarning>
      {date.toLocaleString()}
    </span>
  )
}
```
