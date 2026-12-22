---
title: Reset Transient State When Navigation Hides the Page
impact: MEDIUM
impactDescription: prevents open menus and old success messages when the user comes back
tags: client, activity, cache-components, state, navigation, useLayoutEffect
---

## Reset Transient State When Navigation Hides the Page

With Cache Components, navigation does not unmount a page. Next.js hides up to 3 recent routes with `<Activity>`, so React state, input values and scroll positions are still there when the user returns. Keep that for drafts, filters and expanded sections. Reset state that is only valid for one visit.

**Incorrect (the menu is open again when the user comes back):**

```tsx
'use client'

import Link from 'next/link'
import { useState } from 'react'

export function AccountMenu() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <button onClick={() => setIsOpen((open) => !open)}>Account</button>
      {isOpen && <Link href="/settings">Settings</Link>}
    </>
  )
}
```

**Correct (the cleanup runs when the page is hidden):**

```tsx
'use client'

import Link from 'next/link'
import { useLayoutEffect, useState } from 'react'

export function AccountMenu() {
  const [isOpen, setIsOpen] = useState(false)

  useLayoutEffect(() => {
    return () => setIsOpen(false)
  }, [])

  return (
    <>
      <button aria-expanded={isOpen} onClick={() => setIsOpen((open) => !open)}>Account</button>
      {isOpen && <Link href="/settings">Settings</Link>}
    </>
  )
}
```

- **Create form:** clear its state in the submit handler, before `router.push()`.
- **State that belongs to one user:** set `key={userId}` on the component, or log out with a full page load.
- **Element ids:** use `useId`. A hidden page stays in the DOM, so a fixed id can exist twice.

Reference: [Preserving UI state](https://nextjs.org/docs/app/guides/preserving-ui-state)
