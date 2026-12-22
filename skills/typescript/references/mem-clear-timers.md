---
title: Clear Intervals and Pending Timers
impact: MEDIUM
impactDescription: an interval runs and keeps its callback alive until you clear it
tags: mem, setInterval, setTimeout, cleanup, useEffect
---

## Clear Intervals and Pending Timers

`setInterval` runs until `clearInterval`, and until then its callback and everything it uses stay in memory. A `setTimeout` releases its callback after it runs, but a pending one still fires after its owner is gone.

**Incorrect (no way to stop, each instance polls forever):**

```typescript
class DataPoller {
  start(onData: (orders: Order[]) => void): void {
    setInterval(() => fetchOrders('me').then(onData, reportError), 5000)
  }
}
```

**Correct (the owner keeps the timer and clears it):**

```typescript
class DataPoller {
  #timer?: ReturnType<typeof setInterval>

  start(onData: (orders: Order[]) => void): void {
    this.stop() // a second start() must not leave the first interval running
    this.#timer = setInterval(() => fetchOrders('me').then(onData, reportError), 5000)
  }

  stop(): void {
    clearInterval(this.#timer)
  }
}
```

`ReturnType<typeof setInterval>` is correct in browsers (`number`) and in Node.js (`Timeout`).

**In a React hook,** wrap the callback in `useEffectEvent`. With the callback in the dependency array, an inline function restarts the interval on every render, and it may never fire:

```typescript
import { useEffect, useEffectEvent } from 'react'

function useInterval(callback: () => void, delay: number): void {
  const onTick = useEffectEvent(callback)

  useEffect(() => {
    const id = setInterval(() => onTick(), delay)
    return () => clearInterval(id)
  }, [delay])
}
```

For polling server data in React, use the `refetchInterval` option of TanStack Query instead of your own timer.

Reference: [MDN clearInterval](https://developer.mozilla.org/en-US/docs/Web/API/Window/clearInterval) · [React useEffectEvent](https://react.dev/reference/react/useEffectEvent)
