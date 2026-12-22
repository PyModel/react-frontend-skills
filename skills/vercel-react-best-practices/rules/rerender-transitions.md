---
title: Use Transitions for Non-Urgent Updates
impact: MEDIUM
impactDescription: input stays responsive while a slow update renders
tags: rerender, transitions, startTransition, performance
---

## Use Transitions for Non-Urgent Updates

Mark a non-urgent update that renders slowly as a transition, so that input can interrupt the render between two components. One slow component still blocks. If no output depends on the value, use a ref (see `rerender-use-ref-transient-values`).

**Incorrect (input waits for the whole render):**

```tsx
function ScrollTracker() {
  const [scrollY, setScrollY] = useState(0)
  useEffect(() => {
    const handler = () => setScrollY(window.scrollY)
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [])
  return <Timeline scrollY={scrollY} /> // many slow rows
}
```

**Correct (input can interrupt the render):**

```tsx
import { startTransition } from 'react'

function ScrollTracker() {
  const [scrollY, setScrollY] = useState(0)
  useEffect(() => {
    const handler = () => {
      startTransition(() => setScrollY(window.scrollY))
    }
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [])
  return <Timeline scrollY={scrollY} />
}
```
