---
title: Clean Up Event Listeners
impact: MEDIUM
impactDescription: a listener on window or another long-lived target keeps its owner alive
tags: mem, event-listeners, abort-controller, cleanup, useEffect
---

## Clean Up Event Listeners

A listener on a long-lived target (`window`, `document`, a shared emitter) keeps its callback, and everything the callback uses, alive until you remove it. Each new instance adds one more. Pass an `AbortSignal` when you add the listeners, and abort it once to remove them all.

**Incorrect (every dashboard ever created stays on `window`):**

```typescript
class Dashboard {
  #cache = new Map<string, ReportData>()

  open(): void {
    window.addEventListener('resize', () => this.layout())
    window.addEventListener('offline', () => this.pause())
  }

  layout(): void { /* ... */ }
  pause(): void { /* ... */ }
}
```

**Correct (one signal removes every listener):**

```typescript
class Dashboard {
  #cache = new Map<string, ReportData>()
  #listeners?: AbortController

  open(): void {
    this.close()
    this.#listeners = new AbortController()
    const { signal } = this.#listeners

    window.addEventListener('resize', () => this.layout(), { signal })
    window.addEventListener('offline', () => this.pause(), { signal })
  }

  close(): void {
    this.#listeners?.abort()
  }

  layout(): void { /* ... */ }
  pause(): void { /* ... */ }
}
```

**In a React effect,** the cleanup function aborts. To read a browser value such as `navigator.onLine`, use `useSyncExternalStore` instead of an effect.

```typescript
import { useEffect, useEffectEvent } from 'react'

function useDismiss(onDismiss: () => void): void {
  const dismiss = useEffectEvent(onDismiss)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    window.addEventListener('blur', () => dismiss(), { signal })
    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') dismiss()
    }, { signal })
    return () => controller.abort()
  }, [])
}
```

A listener on an object that you discard together with it, such as a removed button or a closed `WebSocket`, needs no removal: both are collected together. Close the connection itself.

Reference: [MDN addEventListener: signal](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener#signal)
