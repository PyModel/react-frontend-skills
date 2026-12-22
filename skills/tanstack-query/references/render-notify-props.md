---
title: Rely on Tracked Properties Before notifyOnChangeProps
impact: LOW-MEDIUM
impactDescription: preserves safe automatic subscriptions and reserves manual lists for measured cases
tags: render, notifyOnChangeProps, tracked-properties, optimization
---

## Rely on Tracked Properties Before notifyOnChangeProps

TanStack Query tracks which result properties a component reads and re-renders it when one of those properties changes. This is the default. Do not set `notifyOnChangeProps` merely because the result object contains many fields.

**Incorrect (the list omits `data`: the component keeps showing the old value):**

```tsx
function UserName() {
  const { data, error } = useQuery({
    queryKey: ['currentUser'],
    queryFn: fetchCurrentUser,
    notifyOnChangeProps: ['error'],
  })

  return <div>{error ? error.message : data?.name}</div>
}
```

**Correct (the component is tracked for what it reads):**

```tsx
function UserName() {
  const { data, error } = useQuery({
    queryKey: ['currentUser'],
    queryFn: fetchCurrentUser,
  })

  return <div>{error ? error.message : data?.name}</div>
}
```

- Set a manual list only after profiling shows a need, and list every property that affects rendering.
- `notifyOnChangeProps: 'all'` opts out of the tracking; it does not enable it.
- An empty list is for one case only: a `useQuery` that prefetches and whose result the component does not read (see `prefetch-avoid-waterfalls`).
- For the ways to defeat tracking by accident, see `render-tracked-props`.

Reference: [TanStack Query render optimizations](https://tanstack.com/query/latest/docs/framework/react/guides/render-optimizations#tracked-properties)
