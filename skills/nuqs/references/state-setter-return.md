---
title: Use Setter Return Value for URL Access
impact: MEDIUM
impactDescription: gives the URL that nuqs wrote, after it wrote it
tags: state, setter, return-value, url, analytics
---

## Use Setter Return Value for URL Access

URL writes are rate-limited, so the URL is still the old one directly after a setter call. The setter returns a Promise that resolves to the new `URLSearchParams` when the write is done. Use it for share links and analytics.

**Incorrect (the hand-written URL loses the other parameters):**

```tsx
'use client'
import { useQueryState, parseAsString } from 'nuqs'

export default function ShareButton() {
  const [query, setQuery] = useQueryState('q', parseAsString.withDefault(''))

  const share = () => {
    setQuery('shared-term')
    const url = `${window.location.pathname}?q=shared-term`
    navigator.clipboard.writeText(url)
  }

  return <button onClick={share}>Share</button>
}
```

**Correct (wait for the write, then read the URL):**

```tsx
'use client'
import { useState } from 'react'
import { useQueryState, parseAsString } from 'nuqs'

export default function ShareButton() {
  const [, setQuery] = useQueryState('q', parseAsString.withDefault(''))
  const [message, setMessage] = useState('')

  const share = async () => {
    await setQuery('shared-term')
    try {
      await navigator.clipboard.writeText(window.location.href)
      setMessage('Link copied')
    } catch {
      setMessage('Could not copy the link') // no permission, or no HTTPS
    }
  }

  return <><button onClick={share}>Share</button> <span role="status">{message}</span></>
}
```

**For analytics:**

```tsx
const trackSearch = async (term: string) => {
  const search = await setQuery(term)
  analytics.track('search', { term, page: search.get('page') })
}
```

`String(search)` has no leading `?`.

Reference: [nuqs Batching](https://nuqs.dev/docs/batching#multiple-updates-batching)
