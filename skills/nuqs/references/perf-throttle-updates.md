---
title: Throttle Rapid URL Updates
impact: MEDIUM
impactDescription: fewer server requests while a control moves
tags: perf, limitUrlUpdates, throttle, rate-limiting, slider
---

## Throttle Rapid URL Updates

nuqs already throttles URL writes: 50 ms by default, 120 ms in Safari. The Next.js App Router adapter waits up to three times the value, because each update makes three History API calls. The default protects the browser, not your server. When a `shallow: false` parameter changes continuously and the server result must follow, raise the interval with `limitUrlUpdates: throttle(ms)`.

**Incorrect (dragging sends a server request at each default interval):**

```tsx
'use client'

import { parseAsInteger, useQueryState } from 'nuqs'

export default function ZoomSlider() {
  const [zoom, setZoom] = useQueryState(
    'zoom',
    parseAsInteger.withDefault(50).withOptions({ shallow: false })
  )

  return (
    <input
      type="range"
      value={zoom}
      onChange={(event) => setZoom(event.target.valueAsNumber)}
    />
  )
}
```

**Correct (a request about every 1.5 seconds in the App Router, and the slider still moves at once):**

```tsx
'use client'

import { parseAsInteger, throttle, useQueryState } from 'nuqs'

export default function ZoomSlider() {
  const [zoom, setZoom] = useQueryState(
    'zoom',
    parseAsInteger.withDefault(50).withOptions({
      shallow: false,
      limitUrlUpdates: throttle(500),
    })
  )

  return (
    <input
      aria-label="Zoom"
      type="range"
      value={zoom}
      onChange={(event) => setZoom(event.target.valueAsNumber)}
    />
  )
}
```

The hook state updates immediately; only the URL write and any `shallow: false` server request are rate-limited.

Use a call-level override when one update must bypass the configured throttle:

```tsx
import { defaultRateLimit } from 'nuqs'

await setZoom(50, { limitUrlUpdates: defaultRateLimit })
```

When only the final value matters, such as a search text or a price range, use `debounce()` ([perf-debounce-search](perf-debounce-search.md)). A throttle below the browser default has no effect.

Reference: [nuqs rate-limiting options](https://nuqs.dev/docs/options#rate-limiting-url-updates)
