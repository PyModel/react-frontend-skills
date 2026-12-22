---
title: Use Dynamic Imports for Large Modules
impact: HIGH
impactDescription: large, rarely used dependencies move out of the initial bundle
tags: module, dynamic-import, code-splitting, lazy-loading, bundle
---

## Use Dynamic Imports for Large Modules

A dynamic `import()` puts a module in its own chunk and loads it on demand. Use it for large dependencies that only some users need: exports, editors, charts, maps.

**Incorrect (every visitor downloads the chart library):**

```typescript
import Chart from 'chart.js/auto'

export function drawChart(canvas: HTMLCanvasElement, data: number[]) {
  Chart.getChart(canvas)?.destroy() // a canvas holds one chart
  return new Chart(canvas, { type: 'line', data: { labels: data, datasets: [{ data }] } })
}
```

**Correct (the library loads with the action that needs it):**

```typescript
export async function drawChart(canvas: HTMLCanvasElement, data: number[]) {
  const { default: Chart } = await import('chart.js/auto')
  Chart.getChart(canvas)?.destroy() // a canvas holds one chart
  return new Chart(canvas, { type: 'line', data: { labels: data, datasets: [{ data }] } })
}
```

A static import of the same module anywhere in the initial graph cancels the split. For types, use `import type`, which is erased:

```typescript
import type { ChartConfiguration } from 'chart.js'

export const lineChart = (data: number[]): ChartConfiguration => ({
  type: 'line',
  data: { labels: data, datasets: [{ data }] },
})
```

**Components:** declare the lazy component at module level, not inside a component.

```tsx
// React: render it inside <Suspense>
import { lazy } from 'react'

const OrderChart = lazy(() => import('@/components/OrderChart'))
```

```tsx
// Next.js: `ssr: false` is allowed only in a Client Component
'use client'

import dynamic from 'next/dynamic'

const OrderChart = dynamic(() => import('@/components/OrderChart'), {
  ssr: false,
  loading: () => <p>Loading chart…</p>,
})
```

Reference: [MDN import()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import) · [React lazy](https://react.dev/reference/react/lazy) · [Next.js lazy loading](https://nextjs.org/docs/app/guides/lazy-loading)
