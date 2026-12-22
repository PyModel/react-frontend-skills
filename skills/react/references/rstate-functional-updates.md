---
title: Use Functional State Updates for Derived Values
impact: MEDIUM-HIGH
impactDescription: prevents stale closures, stable callbacks
tags: state, useState, functional, closures
---

## Use Functional State Updates for Derived Values

When new state depends on previous state, pass a function to the setter. React calls it with the latest queued state, so it is correct after an `await`, in a timer, and for several updates in one event.

**Incorrect (the callback depends on `count` and changes with it):**

```typescript
function Counter() {
  const [count, setCount] = useState(0)

  const increment = useCallback(() => {
    setCount(count + 1)  // Captures count at creation time
  }, [count])  // Without count here, it would always set the same value

  return <button onClick={increment}>{count}</button>
}
// increment recreated on every count change
```

**Correct (functional update, stable callback):**

```typescript
function Counter() {
  const [count, setCount] = useState(0)

  const increment = useCallback(() => {
    setCount(c => c + 1)  // Always uses latest count
  }, [])  // Empty deps - never recreated

  return <button onClick={increment}>{count}</button>
}
// increment is stable, safe to pass to memoized children
```

**Multiple updates in sequence:**

```typescript
function addThreeWrong() {
  // All three calls use the count of this render
  setCount(count + 1)
  setCount(count + 1)
  setCount(count + 1)
  // Result: count + 1
}

function addThree() {
  // Each update receives the previous result
  setCount(c => c + 1)
  setCount(c => c + 1)
  setCount(c => c + 1)
  // Result: count + 3
}
```
