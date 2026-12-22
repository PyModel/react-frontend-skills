---
title: Avoid Hydration Mismatches
impact: LOW-MEDIUM
impactDescription: avoids a client re-render of the mismatched tree and wrong text on screen
tags: client, hydration, mismatch, ssr
---

## Avoid Hydration Mismatches

The first client render must produce the same HTML as the server. Do not read the clock, random values or browser APIs during that render. With Cache Components, reading the current time or a random value in a Client Component outside `<Suspense>` also fails `next build`.

**Incorrect (hydration mismatch):**

```typescript
'use client'

export function Greeting() {
  // Different on server vs client
  const time = new Date().toLocaleTimeString()

  return <p>Current time: {time}</p>
}
// Server renders "10:30:00", client hydrates with "10:30:01" → mismatch!
```

**Correct (defer client-only values):**

```typescript
'use client'

import { useState, useEffect } from 'react'

export function Greeting() {
  const [time, setTime] = useState<string | null>(null)

  useEffect(() => {
    setTime(new Date().toLocaleTimeString())
    const interval = setInterval(() => {
      setTime(new Date().toLocaleTimeString())
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  // Render nothing or placeholder on server
  if (!time) return <p>Loading time...</p>

  return <p>Current time: {time}</p>
}
```

**Correct (skip server rendering for the component):**

```typescript
'use client'

import { Suspense, use, useEffect, useState } from 'react'
import { browser } from 'react-dom'

function Clock() {
  use(browser('shows the user local time')) // server renders the fallback
  const [time, setTime] = useState(() => new Date().toLocaleTimeString())

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date().toLocaleTimeString()), 1000)
    return () => clearInterval(interval)
  }, [])

  return <p>Current time: {time}</p>
}

export function Greeting() {
  return (
    <Suspense fallback={<p>Loading time...</p>}>
      <Clock />
    </Suspense>
  )
}
```

This drops the `null` state. The effect remains only for the interval. See the react skill's `effect-use-browser-only`.

**Alternative (`suppressHydrationWarning` for a value formatted in the user's locale):**

```typescript
'use client'

export function PublishedAt({ date }: { date: string }) {
  return (
    <time dateTime={date} suppressHydrationWarning>
      {new Date(date).toLocaleDateString()}
    </time>
  )
}
```

It hides the warning for the text of this one element. React keeps the server text until the next update, so use it only when the server value is acceptable.

**Common causes:**
- `Date.now()`, `Math.random()`
- `typeof window !== 'undefined'` branches, `window.innerWidth`, `navigator.userAgent`
- Browser extensions modifying HTML
- Different locales on server/client

Reference: [hydrateRoot](https://react.dev/reference/react-dom/client/hydrateRoot)
