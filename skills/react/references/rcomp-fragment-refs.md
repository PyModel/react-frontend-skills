---
title: Attach DOM Behavior to Siblings with Fragment Refs
impact: LOW-MEDIUM
impactDescription: ref access to child DOM without wrapper elements
tags: react, fragment, ref, dom, layout
---

## Attach DOM Behavior to Siblings with Fragment Refs

Pass a `ref` to `<Fragment>` (React 19.3) to get a `FragmentInstance`. Its methods act on the DOM nodes that the children render, such as event listeners, focus, and visibility observation. You need no wrapper `<div>`, which can break a layout, and the child components need no `ref` prop.

**Incorrect (wrapper div just to hold a ref):**

```tsx
function CardGroup({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      // observe cards...
    })
    ref.current?.querySelectorAll('.card').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  // The extra div breaks grid/flex parent layouts
  return <div ref={ref}>{children}</div>
}
```

**Correct (Fragment ref, no wrapper):**

```tsx
import { Fragment, useLayoutEffect, useRef, type FragmentInstance, type ReactNode } from 'react'

function CardGroup({ children }: { children: ReactNode }) {
  const fragmentRef = useRef<FragmentInstance>(null)

  useLayoutEffect(() => {
    const group = fragmentRef.current
    const observer = new IntersectionObserver((entries) => {
      // track visibility...
    })
    // Children added later are observed too
    group?.observeUsing(observer)
    return () => group?.unobserveUsing(observer)
  }, [])

  return <Fragment ref={fragmentRef}>{children}</Fragment>
}
```

**Common fragment instance methods:**

```tsx
function example(group: FragmentInstance) {
  group.addEventListener('click', handler)  // on every first-level DOM child
  group.focus()                             // first focusable node, at any depth
  group.focusLast()
  group.observeUsing(observer)              // IntersectionObserver or ResizeObserver
  group.scrollIntoView()                    // takes a boolean, not an options object
  return group.getClientRects()             // DOMRect[], one or more per child
}
```

**Notes:**

- "First-level" means the outermost DOM nodes. React looks through components to find them, but not inside another DOM element. `focus()` and `focusLast()` are the exception: they search nested nodes.
- The short syntax `<>` accepts neither `ref` nor `key`; import `Fragment`.

Reference: [Fragment](https://react.dev/reference/react/Fragment#fragmentinstance)
