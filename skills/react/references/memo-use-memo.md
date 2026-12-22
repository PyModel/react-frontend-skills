---
title: Use useMemo for Expensive Calculations
impact: MEDIUM
impactDescription: skips expensive recalculation on re-renders
tags: memo, useMemo, performance, calculation
---

## Use useMemo for Expensive Calculations

Wrap expensive computations in useMemo to cache results between renders. Only recalculate when dependencies change.

**Incorrect (recalculates on every render):**

```typescript
function AnalyticsChart({ data, filter }: { data: DataPoint[]; filter: Filter }) {
  // Expensive aggregation runs on every render
  const aggregated = data
    .filter(d => matchesFilter(d, filter))
    .reduce((acc, d) => aggregate(acc, d), initialAcc)

  return <Chart data={aggregated} />
}
// Parent re-render → expensive calculation runs
```

**Correct (memoized calculation):**

```typescript
import { useMemo } from 'react'

function AnalyticsChart({ data, filter }: { data: DataPoint[]; filter: Filter }) {
  const aggregated = useMemo(() => {
    return data
      .filter(d => matchesFilter(d, filter))
      .reduce((acc, d) => aggregate(acc, d), initialAcc)
  }, [data, filter])

  return <Chart data={aggregated} />
}
// Only recalculates when data or filter changes
```

**When to use useMemo:**
- A calculation that you measured as slow (1 ms or more), such as a transform over thousands of items
- A value passed to a `memo` component
- A value that an effect or another Hook depends on

**When NOT to use useMemo:**
- Simple calculations (addition, string concatenation)
- When the component rarely re-renders
- When dependencies change on every render

**Note:** When React Compiler is enabled, it memoizes these values for you. Add `useMemo` by hand only where the compiler is off or as an escape hatch for an effect dependency.

Reference: [useMemo](https://react.dev/reference/react/useMemo)
