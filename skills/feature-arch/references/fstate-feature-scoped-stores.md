---
title: Scope State Stores to Features
impact: MEDIUM
impactDescription: a feature can be tested, changed and removed together with its state
tags: fstate, stores, scope, zustand
---

## Scope State Stores to Features

Each feature that needs a store has its own. Export functions and hooks for the page, not the store itself. One store for the whole application couples all features through its shape.

**Incorrect (one store for all features):**

```typescript
// src/stores/store.ts
import { create } from 'zustand'

interface AppState {
  cartLines: CartLine[]
  toasts: string[]
  isSidebarOpen: boolean
}

export const useAppStore = create<AppState>()(() => ({
  cartLines: [],
  toasts: [],
  isSidebarOpen: false,
}))
```

**Correct (the store is a private file of the cart):**

```typescript
// src/features/cart/stores/cart-store.ts
import { create } from 'zustand'

interface CartState {
  lines: CartLine[]
}

const useCartStore = create<CartState>()(() => ({ lines: [] }))

// Actions do not need the hook, so event handlers can call them directly
export function addToCart(line: CartLine) {
  useCartStore.setState((state) => ({ lines: [...state.lines, line] }))
}

export function clearCart() {
  useCartStore.setState({ lines: [] })
}

export const useCartLines = () => useCartStore((state) => state.lines)
```

- The page uses `useCartLines()` and passes the lines to checkout. Another feature does not import them.
- The current user, the theme, the locale and feature flags change rarely, and all features read them. Share them with a context in `shared/` that the app layer fills.
- First check that you need a store. Server data belongs in the query cache, filters in the URL, and the state of one component in `useState`.
- In Next.js, a module-level store is shared by all requests on the server. Do not write to it during server rendering.

Reference: [Zustand - Next.js guide](https://zustand.docs.pmnd.rs/learn/guides/nextjs) · [FSD - zero coupling and high cohesion](https://feature-sliced.design/docs/reference/slices-segments#zero-coupling-high-cohesion)
