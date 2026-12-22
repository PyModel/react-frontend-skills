---
title: Avoid Premature Memoization
impact: MEDIUM
impactDescription: less code to read; memoize only what a measurement shows is slow
tags: memo, premature, profiling, performance
---

## Avoid Premature Memoization

`useMemo`, `useCallback`, and `memo` add code to read and dependency arrays to maintain. They help only when they skip expensive work, so profile first. If the project enables React Compiler, let it memoize and do not add these by hand.

**Incorrect (three hooks that skip no expensive work):**

```typescript
function SimpleList({ items }: { items: string[] }) {
  // Unnecessary - simple calculation
  const count = useMemo(() => items.length, [items])

  // Unnecessary - string concatenation is fast
  const title = useMemo(() => `${count} items`, [count])

  // Unnecessary - simple callback on simple component
  const handleClick = useCallback((id: string) => {
    console.log(id)
  }, [])

  return (
    <ul>
      <li>{title}</li>
      {items.map(item => (
        <li key={item}><button onClick={() => handleClick(item)}>{item}</button></li>
      ))}
    </ul>
  )
}
// The arrow in onClick is new on every render, so handleClick gains nothing
```

**Correct (memoize only what's needed):**

```typescript
function SimpleList({ items }: { items: string[] }) {
  // No memoization needed for cheap operations
  const count = items.length
  const title = `${count} items`

  return (
    <ul>
      <li>{title}</li>
      {items.map(item => (
        <li key={item}><button onClick={() => console.log(item)}>{item}</button></li>
      ))}
    </ul>
  )
}
```

**When to memoize:**
- React Profiler shows that a slow component re-renders often with the same props
- A calculation takes 1 ms or more when you time it, and its inputs rarely change
- An object or function is a prop of a `memo` component or a dependency of an effect

**When NOT to memoize:**
- Simple calculations (length, concatenation)
- Interactions with no perceptible lag
- Dependencies that change on every render

Reference: [Should you add useMemo everywhere?](https://react.dev/reference/react/useMemo#should-you-add-usememo-everywhere)
