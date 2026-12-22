---
title: Use Context Sparingly for Feature State
impact: MEDIUM
impactDescription: a component renders only when the part that it reads changes
tags: fstate, context, provider, zustand, selectors
---

## Use Context Sparingly for Feature State

Every component that reads a context renders again when the context value changes, also if it uses another field of it. Use context for values that change rarely, such as the theme or the current user. Use a store with selectors for state that changes often and has several readers.

**Incorrect (the badge renders for each change of the cart):**

```typescript
const CartContext = createContext<{ lines: CartLine[]; note: string }>({ lines: [], note: '' })

function CartBadge() {
  const { lines } = useContext(CartContext) // Also renders for each letter of the note
  return <span>{lines.length}</span>
}
```

**Correct (a selector for the value that is shown):**

```typescript
import { create } from 'zustand'

const useCartStore = create<{ lines: CartLine[]; note: string }>()(() => ({ lines: [], note: '' }))

function CartBadge() {
  const count = useCartStore((state) => state.lines.length)
  return <span>{count}</span>
}
```

**A selector must return the same reference for the same state.** One that builds an array or object, such as `state.lines.filter(...)`, makes React render without end. Wrap it in `useShallow` from `zustand/shallow`, or select `lines` and filter in the component.

First try to pass props or `children` (see `fcomp-composition-over-props`). Most state needs neither a context nor a store.

Reference: [React - useContext](https://react.dev/reference/react/useContext#caveats) · [Zustand - useShallow](https://zustand.docs.pmnd.rs/learn/guides/prevent-rerenders-with-use-shallow)
