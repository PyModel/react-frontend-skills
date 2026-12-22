---
title: Use Dynamic Imports for Heavy Components
impact: HIGH
impactDescription: keeps code for UI that is not on screen out of the initial JavaScript
tags: build, dynamic-import, code-splitting, lazy-loading
---

## Use Dynamic Imports for Heavy Components

Next.js already splits Client Component code by route. Use `next/dynamic` to split further, for large UI that is not on screen when the page loads: an editor behind a button, a chart in a closed tab, a modal. Each split adds a network request, so import small components normally.

**Incorrect (a panel few visitors open ships with the page):**

```tsx
'use client'

import { useState } from 'react'
import { ChartEditor } from '@/components/ChartEditor'

export function Dashboard() {
  const [editing, setEditing] = useState(false)

  return (
    <div>
      <button onClick={() => setEditing(true)}>Edit chart</button>
      {editing && <ChartEditor />}
    </div>
  )
}
// The static import puts ChartEditor in the route's initial JavaScript
```

**Correct (loaded when it first renders):**

```tsx
'use client'

import { useState, useTransition } from 'react'
import dynamic from 'next/dynamic'

const ChartEditor = dynamic(() =>
  import('@/components/ChartEditor').then((mod) => mod.ChartEditor)
)

export function Dashboard() {
  const [editing, setEditing] = useState(false)
  const [isPending, startTransition] = useTransition()

  return (
    <div>
      <button
        disabled={isPending}
        onClick={() => startTransition(() => setEditing(true))}
      >
        {isPending ? 'Opening…' : 'Edit chart'}
      </button>
      {editing && <ChartEditor />}
    </div>
  )
}
```

The transition keeps the current UI on screen while the code loads. Without it, the nearest `<Suspense>` or `loading.tsx` fallback replaces the UI it wraps.

**Choose by what the component needs:**

- Visible on load: import it normally, so it is prerendered with the page.
- Visible on load but reads browser APIs while rendering: `use(browser())` inside `<Suspense>` (see the react skill's `effect-use-browser-only`).
- Its module touches `window` or `document` when imported: `dynamic(() => import('./Map'), { ssr: false })`. This works only in a Client Component; in a Server Component it is an error.

Call `dynamic()` at module level in a Client Component. A Server Component that dynamically imports a Client Component does not split it into its own chunk.

Reference: [Lazy loading](https://nextjs.org/docs/app/guides/lazy-loading)
