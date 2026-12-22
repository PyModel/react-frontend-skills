---
title: Animate UI Changes with ViewTransition
impact: MEDIUM
impactDescription: native View Transition API animations without manual class juggling
tags: react, animation, view-transition, transitions
---

## Animate UI Changes with ViewTransition

Stable in React 19.3. `<ViewTransition>` animates children as they enter, exit, move, or resize using the browser's View Transition API. Wrap any element whose mount/unmount or style change should animate; React picks the animation from how the tree changed.

**Incorrect (hand-rolled animation state):**

```tsx
// Manually toggling CSS classes around state changes
const [animating, setAnimating] = useState(false)

function removeItem(id: string) {
  setAnimating(true)
  startTransition(() => setItems(items.filter((i) => i.id !== id)))
  // Hope the CSS class lands before React re-renders...
  setTimeout(() => setAnimating(false), 300)
}
```

**Correct (ViewTransition handles enter/exit/move/resize):**

```tsx
import { ViewTransition, useState, startTransition } from 'react'

function TodoList() {
  const [showItem, setShowItem] = useState(false)
  return (
    <>
      <button onClick={() => startTransition(() => setShowItem(true))}>
        Show
      </button>
      {/* ViewTransition must come before any DOM node to animate enter and exit */}
      {showItem && (
        <ViewTransition>
          <TodoItem />
        </ViewTransition>
      )}
    </>
  )
}
// Animations trigger when an update inside startTransition
// mounts, unmounts, moves, or resizes the wrapped content
```

**Custom animations with addTransitionType:**

```tsx
import {
  ViewTransition,
  addTransitionType,
  startTransition,
} from 'react'

// In your router on navigation. Call addTransitionType inside startTransition,
// next to the state update it describes.
function navigate(url: string, direction: 'back' | 'forward') {
  startTransition(() => {
    addTransitionType(`navigation-${direction}`)
    setUrl(url)
  })
}

// Each value is a view transition class. Define it in CSS:
// ::view-transition-new(.slide-left) { animation-name: slide-in-left; }
const page = (
  <ViewTransition
    default={{
      'navigation-back': 'slide-right',
      'navigation-forward': 'slide-left',
      default: 'auto',
    }}
  >
    <Page />
  </ViewTransition>
)
```

**Notes:**

- Animations run on updates marked as Transitions (`startTransition`, `useDeferredValue`, `<Suspense>` reveals); other `setState` updates do not animate.
- The props `enter`, `exit`, `update`, `share`, and `default` take `'auto'`, `'none'`, a view transition class, or an object that maps transition types to one of these. `default="none"` turns off every trigger that you do not list.
- React waits up to 500 ms for new fonts and visible images before it starts the animation.
- React does not disable animations for `prefers-reduced-motion`. Add that media query to your view transition CSS.
- In browsers without the View Transition API, React skips the animation and renders the update normally.

Reference: [ViewTransition](https://react.dev/reference/react/ViewTransition)
