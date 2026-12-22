---
title: Understand Structural Sharing
impact: LOW
impactDescription: automatic reference stability for unchanged data
tags: render, structural-sharing, reference, stability
---

## Understand Structural Sharing

After a refetch, TanStack Query keeps the old reference for every part of the JSON data that did not change. Memoized components, effects and `select` then see no change.

**How it works:**

```typescript
// First fetch returns: { user: { id: 1, name: 'Alice' }, settings: { theme: 'dark' } }
// Second fetch returns: { user: { id: 1, name: 'Alice' }, settings: { theme: 'light' } }

// After structural sharing:
// - Top-level object: NEW reference (something changed)
// - user object: SAME reference (unchanged)
// - settings object: NEW reference (theme changed)
```

It works only for plain objects, arrays and primitives. A `Date`, `Map`, `Set` or class instance always counts as changed, and so does every object that contains one.

**Incorrect (Dates from queryFn give new references on every refetch):**

```typescript
const { data } = useQuery({
  queryKey: ['meetings'],
  queryFn: async () => {
    const meetings = await fetchMeetings()
    return meetings.map((meeting) => ({ ...meeting, startsAt: new Date(meeting.startsAt) }))
  },
})
```

**Correct (cache the raw JSON and convert in a stable select):**

```typescript
// Runs only when the raw data changes, so an unchanged refetch keeps the same Dates
const withDates = (meetings: Meeting[]) =>
  meetings.map((meeting) => ({ ...meeting, startsAt: new Date(meeting.startsAt) }))

const { data } = useQuery({
  queryKey: ['meetings'],
  queryFn: fetchMeetings,
  select: withDates,
})
```

Set `structuralSharing: false` only when profiling shows that the comparison of a very large response is expensive.

Reference: [Render Optimizations](https://tanstack.com/query/latest/docs/framework/react/guides/render-optimizations)
