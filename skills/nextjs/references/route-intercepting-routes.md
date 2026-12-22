---
title: Use Intercepting Routes for Modal Patterns
impact: MEDIUM
impactDescription: a modal gets a shareable URL and closes with the back button
tags: route, intercepting-routes, modal, navigation
---

## Use Intercepting Routes for Modal Patterns

An intercepting route shows a page as a modal over the current one on client navigation, and as a full page on direct access or reload. Use it for photo galleries, login dialogs and detail views. It needs a parallel slot that the layout renders.

**Incorrect (modal state is lost on reload and has no URL):**

```tsx
'use client'

import { useState } from 'react'

export function PhotoGallery({ photos }: { photos: Photo[] }) {
  const [selected, setSelected] = useState<Photo | null>(null)

  return (
    <>
      {photos.map((photo) => (
        <button key={photo.id} onClick={() => setSelected(photo)}>
          <img src={photo.url} alt={photo.alt} />
        </button>
      ))}
      {selected && <PhotoDialog photo={selected} onClose={() => setSelected(null)} />}
    </>
  )
}
```

**Correct (intercepted route in a `@modal` slot):**

```text
app/
├── layout.tsx              # renders {children} and {modal}
├── page.tsx                # gallery, with <Link href="/photo/1">
├── @modal/
│   ├── default.tsx         # returns null: no modal
│   └── (.)photo/[id]/
│       └── page.tsx        # client navigation
└── photo/[id]/
    └── page.tsx            # direct access and reload
```

```tsx
// app/layout.tsx
export default function RootLayout({
  children,
  modal,
}: {
  children: React.ReactNode
  modal: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        {children}
        {modal}
      </body>
    </html>
  )
}

// app/@modal/(.)photo/[id]/page.tsx
export default function PhotoModal({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Modal>
      <Suspense fallback={<PhotoSkeleton />}>
        <PhotoDetail params={params} />
      </Suspense>
    </Modal>
  )
}
```

```tsx
// components/Modal.tsx
'use client'

import { useRouter } from 'next/navigation'
import { useLayoutEffect, useRef } from 'react'

export function Modal({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const ref = useRef<HTMLDialogElement>(null)

  useLayoutEffect(() => {
    const dialog = ref.current
    dialog?.showModal() // moves focus into the dialog and blocks the page behind it
    return () => dialog?.close() // navigation can hide the slot without unmounting it
  }, [])

  return (
    <dialog ref={ref} aria-label="Photo" onCancel={() => router.back()}>
      <button onClick={() => router.back()}>Close</button>
      {children}
    </dialog>
  )
}
```

If the modal closes through a `<Link>` instead of `router.back()`, the slot must match the target route: add `@modal/[...catchAll]/page.tsx` that returns `null`. Otherwise the modal stays open.

**Interception conventions** (relative to route segments, not folders, so `@modal` does not count):

- `(.)`: same level
- `(..)`: one level up
- `(..)(..)`: two levels up
- `(...)`: from the root `app` directory

Reference: [Intercepting Routes](https://nextjs.org/docs/app/api-reference/file-conventions/intercepting-routes) · [Modals](https://nextjs.org/docs/app/api-reference/file-conventions/parallel-routes#modals)
