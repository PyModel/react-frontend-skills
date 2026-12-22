---
title: Use Preload Pattern for Critical Data
impact: MEDIUM
impactDescription: starts a child's request before the parent's blocking work instead of after it
tags: server, preload, data-fetching, optimization
---

## Use Preload Pattern for Critical Data

When a component awaits something before it renders a child, the child's request starts late even though its inputs are already known. Start that request first with a `preload` function. Without blocking work in the parent, preloading gains nothing.

**Incorrect (the item request waits for the availability check):**

```tsx
async function ItemSection({ id }: { id: string }) {
  const isAvailable = await checkIsAvailable(id)

  return isAvailable ? <Item id={id} /> : null // getItem starts only now
}

async function Item({ id }: { id: string }) {
  const item = await getItem(id)
  return <h1>{item?.name}</h1>
}
```

**Correct (both requests run at the same time):**

```tsx
// lib/data.ts
import 'server-only'
import { cache } from 'react'

export const getItem = cache(async (id: string) => {
  return db.item.findUnique({ where: { id } })
})

export const preloadItem = (id: string) => {
  // Start it, do not await. The catch prevents an unhandled rejection
  // while the parent waits; Item still receives the error
  void getItem(id).catch(() => {})
}

// app/item/[id]/item-section.tsx
export async function ItemSection({ id }: { id: string }) {
  preloadItem(id)
  const isAvailable = await checkIsAvailable(id)

  return isAvailable ? <Item id={id} /> : null // Item awaits the same promise
}
```

The read must deduplicate, so the child's `getItem(id)` returns the promise that `preloadItem` started: wrap a database call in `cache()` or `'use cache'`. A GET `fetch` does this by itself. The request also runs when the check fails, so preload only what is cheap to waste.

Reference: [Preloading data](https://nextjs.org/docs/app/getting-started/fetching-data#preloading-data)
