---
title: Use Dynamic Imports for Large Modules
impact: HIGH
impactDescription: large, rarely used dependencies move out of the initial bundle
tags: module, dynamic-import, code-splitting, lazy-loading, bundle
---

## Use Dynamic Imports for Large Modules

A dynamic `import()` puts a module in its own chunk and loads it on demand. Use it for large dependencies that only some users need: exports, editors, charts, maps.

**Incorrect (every visitor downloads both libraries):**

```typescript
import ExcelJS from 'exceljs'
import Chart from 'chart.js/auto'

export async function exportOrders(orders: Order[]) {
  const workbook = new ExcelJS.Workbook()
  workbook.addWorksheet('Orders').addRows(orders.map((order) => [order.id, order.total]))
  return workbook.xlsx.writeBuffer()
}

export function drawChart(canvas: HTMLCanvasElement, data: number[]) {
  return new Chart(canvas, { type: 'line', data: { labels: data, datasets: [{ data }] } })
}
```

**Correct (each library loads with the action that needs it):**

```typescript
export async function exportOrders(orders: Order[]) {
  const { default: ExcelJS } = await import('exceljs')
  const workbook = new ExcelJS.Workbook()
  workbook.addWorksheet('Orders').addRows(orders.map((order) => [order.id, order.total]))
  return workbook.xlsx.writeBuffer()
}

export async function drawChart(canvas: HTMLCanvasElement, data: number[]) {
  const { default: Chart } = await import('chart.js/auto')
  return new Chart(canvas, { type: 'line', data: { labels: data, datasets: [{ data }] } })
}
```

A static import of the same module anywhere in the initial graph cancels the split. For types, use `import type`, which is erased:

```typescript
import type { Workbook } from 'exceljs'

export async function createWorkbook(): Promise<Workbook> {
  const { default: ExcelJS } = await import('exceljs')
  return new ExcelJS.Workbook()
}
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
