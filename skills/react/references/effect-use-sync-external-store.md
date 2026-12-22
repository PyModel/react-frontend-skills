---
title: Use useSyncExternalStore for External Subscriptions
impact: MEDIUM
impactDescription: correct subscription handling, SSR compatible
tags: effect, useSyncExternalStore, subscription, external
---

## Use useSyncExternalStore for External Subscriptions

For subscribing to external data sources (browser APIs, third-party stores), use `useSyncExternalStore` instead of manual useEffect subscriptions.

**Incorrect (manual subscription in effect misses the current value):**

```typescript
function NetworkStatus() {
  const [isOnline, setIsOnline] = useState(true)

  useEffect(() => {
    function handleOnline() { setIsOnline(true) }
    function handleOffline() { setIsOnline(false) }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])
  // Shows "Online" until the first event, even when the browser is offline

  return <span>{isOnline ? 'Online' : 'Offline'}</span>
}
```

**Correct (useSyncExternalStore):**

```typescript
import { useSyncExternalStore } from 'react'

function subscribe(callback: () => void) {
  window.addEventListener('online', callback)
  window.addEventListener('offline', callback)
  return () => {
    window.removeEventListener('online', callback)
    window.removeEventListener('offline', callback)
  }
}

function NetworkStatus() {
  const isOnline = useSyncExternalStore(
    subscribe,
    () => navigator.onLine,      // Client value
    () => true                    // Server value (SSR)
  )

  return <span>{isOnline ? 'Online' : 'Offline'}</span>
}
```

**For browser storage:**

```typescript
// Module scope: a stable subscribe function. An inline arrow would be a new
// function every render, and React resubscribes whenever it changes.
// The storage event fires only in other tabs. To update this tab too, notify
// the subscribers from the function that writes the key.
function subscribeToStorage(callback: () => void) {
  window.addEventListener('storage', callback)
  return () => window.removeEventListener('storage', callback)
}

function useLocalStorage(key: string) {
  return useSyncExternalStore(
    subscribeToStorage,
    () => localStorage.getItem(key),
    () => null  // SSR fallback
  )
}
```

`getSnapshot` must return the same value until the store changes. A new object or array per call, such as `JSON.parse(...)`, causes an infinite loop; parse the returned string during render instead.

Reference: [useSyncExternalStore](https://react.dev/reference/react/useSyncExternalStore)
