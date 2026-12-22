---
title: Use useEffectEvent for Non-Reactive Logic
impact: MEDIUM
impactDescription: separates reactive from non-reactive code
tags: effect, useEffectEvent, non-reactive, events
---

## Use useEffectEvent for Non-Reactive Logic

`useEffectEvent` creates a function that always sees the latest values but doesn't trigger effect re-runs. Use it for "event-like" behavior inside effects.

**Incorrect (including non-reactive values in deps):**

```typescript
function ChatRoom({ roomId, theme }: { roomId: string; theme: Theme }) {
  useEffect(() => {
    const connection = createConnection(roomId)
    connection.on('message', (msg: Message) => {
      // theme is needed but shouldn't reconnect when it changes
      showNotification(msg, theme)
    })
    connection.connect()
    return () => connection.disconnect()
  }, [roomId, theme])  // Reconnects when theme changes!
}
```

**Correct (useEffectEvent for non-reactive logic):**

```typescript
import { useEffect, useEffectEvent } from 'react'

function ChatRoom({ roomId, theme }: { roomId: string; theme: Theme }) {
  // Non-reactive: doesn't cause effect to re-run
  const onMessage = useEffectEvent((msg: Message) => {
    showNotification(msg, theme)  // Always reads latest theme
  })

  useEffect(() => {
    const connection = createConnection(roomId)
    connection.on('message', onMessage)
    connection.connect()
    return () => connection.disconnect()
  }, [roomId])  // Only reconnects when roomId changes
}
```

**When to use useEffectEvent:**
- Reading the latest props/state from callbacks invoked by an Effect
- Logging or notification logic that is non-reactive relative to the Effect
- Keeping subscription setup reactive only to the values that define that subscription

Call Effect Events only from Effects or other Effect Events. Do not call them during render, pass them to children or other Hooks, or use them to hide a genuinely reactive dependency. Their identity changes on every render, so keep them out of dependency arrays; `eslint-plugin-react-hooks` enforces both rules.

Reference: [useEffectEvent](https://react.dev/reference/react/useEffectEvent)
