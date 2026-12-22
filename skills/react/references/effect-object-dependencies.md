---
title: Avoid Object and Array Dependencies in Effects
impact: MEDIUM
impactDescription: prevents an effect from re-running after every render
tags: effect, dependencies, objects, arrays
---

## Avoid Object and Array Dependencies in Effects

Objects and arrays created during render have new references each time, so an effect that depends on one re-runs after every render. If that effect also sets state, it loops. Move the object outside the component, inside the effect, or memoize it.

**Incorrect (object dependency reconnects after every render):**

```typescript
function ChatRoom({ roomId }: { roomId: string }) {
  const options = { roomId, serverUrl: 'https://chat.example.com' }

  useEffect(() => {
    const connection = createConnection(options)
    connection.connect()
    return () => connection.disconnect()
  }, [options])  // New object every render = new connection every render
}
```

**Correct (extract primitive dependencies):**

```typescript
function ChatRoom({ roomId }: { roomId: string }) {
  useEffect(() => {
    const options = { roomId, serverUrl: 'https://chat.example.com' }
    const connection = createConnection(options)
    connection.connect()
    return () => connection.disconnect()
  }, [roomId])  // Primitive dependency, stable
}
```

**Alternative (memoize if something else needs the object too):**

```typescript
function ChatRoom({ roomId }: { roomId: string }) {
  const options = useMemo(() => ({
    roomId,
    serverUrl: 'https://chat.example.com'
  }), [roomId])

  useEffect(() => {
    const connection = createConnection(options)
    connection.connect()
    return () => connection.disconnect()
  }, [options])  // Stable reference when roomId is same
}
```

**Best practice:** Use primitive values in dependency arrays when possible. If you need an object, create it inside the effect.

Reference: [Removing Effect Dependencies](https://react.dev/learn/removing-effect-dependencies#does-some-reactive-value-change-unintentionally)
