---
title: Subscribe Once and Call the Latest Handler
impact: LOW
impactDescription: stable subscriptions
tags: advanced, hooks, useEffectEvent, refs, event-handlers, optimization
---

## Subscribe Once and Call the Latest Handler

Wrap a callback in `useEffectEvent` when an effect must not re-subscribe each time the callback changes.

**Incorrect (re-subscribes on every render):**

```tsx
function useWindowEvent(event: string, handler: (e: Event) => void) {
  useEffect(() => {
    window.addEventListener(event, handler)
    return () => window.removeEventListener(event, handler)
  }, [event, handler])
}
```

**Correct (stable subscription):**

```tsx
import { useEffectEvent } from 'react'

function useWindowEvent(event: string, handler: (e: Event) => void) {
  const onEvent = useEffectEvent(handler)

  useEffect(() => {
    window.addEventListener(event, onEvent)
    return () => window.removeEventListener(event, onEvent)
  }, [event])
}
```

Calling it inside the effect always runs the latest version of the handler. Its identity changes on every render, so keep it out of dependency arrays (see `advanced-effect-event-deps`).

An Effect Event may be called only from effects. When other code must also call the latest handler, store the handler in a ref that an effect updates.
