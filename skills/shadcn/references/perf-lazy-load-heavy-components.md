---
title: Lazy Load Heavy Components
impact: MEDIUM
impactDescription: the first page load does not include code that the user may never open
tags: perf, lazy-loading, dynamic-import, code-splitting, bundle
---

## Lazy Load Heavy Components

Charts, editors and maps bring large libraries. Load them with a dynamic import when the user opens them, and show a `Skeleton` of the same size while they load. Check the bundle analyzer first: a small component does not need its own request.

**Incorrect (the editor is in the first bundle although it is closed):**

```tsx
import { RichTextEditor } from "@/components/rich-text-editor"

function Notes() {
  const [isEditing, setIsEditing] = useState(false)

  return isEditing ? <RichTextEditor /> : <Button onClick={() => setIsEditing(true)}>Edit</Button>
}
```

**Correct (Next.js):**

```tsx
"use client"

import dynamic from "next/dynamic"
import { Skeleton } from "@/components/ui/skeleton"

const RichTextEditor = dynamic(
  () => import("@/components/rich-text-editor").then((module) => module.RichTextEditor),
  {
    loading: () => <Skeleton className="h-75 w-full" />,
    ssr: false, // For browser-only libraries. Allowed only in a Client Component
  }
)

function Notes() {
  const [isEditing, setIsEditing] = useState(false)

  return isEditing ? <RichTextEditor /> : <Button onClick={() => setIsEditing(true)}>Edit</Button>
}
```

**Correct (React without Next.js; `lazy` needs a default export):**

```tsx
import { lazy, Suspense, useState } from "react"

const RichTextEditor = lazy(async () => {
  const { RichTextEditor } = await import("@/components/rich-text-editor")
  return { default: RichTextEditor }
})

function Notes() {
  const [isEditing, setIsEditing] = useState(false)
  if (!isEditing) return <Button onClick={() => setIsEditing(true)}>Edit</Button>

  return (
    <Suspense fallback={<Skeleton className="h-75 w-full" />}>
      <RichTextEditor />
    </Suspense>
  )
}
```

Do not lazy load what is visible on the first screen: the user then waits for an extra request.

Reference: [Next.js lazy loading](https://nextjs.org/docs/app/guides/lazy-loading) · [React lazy](https://react.dev/reference/react/lazy)
