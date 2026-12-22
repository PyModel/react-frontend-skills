---
title: Create Feature State per Visit
impact: MEDIUM
impactDescription: a new checkout does not start with the data of the previous one
tags: fstate, reset, stores, lifecycle, zustand
---

## Create Feature State per Visit

A module-level store lives as long as the browser tab. For a flow such as a checkout or a wizard, create the state when the flow is mounted. React then removes it with the component, and no reset can be forgotten.

**Incorrect (the second checkout starts at step 3):**

```typescript
import { create } from 'zustand'

const useCheckoutStore = create<{ step: number }>()(() => ({ step: 1 }))

export function CheckoutPage() {
  const step = useCheckoutStore((state) => state.step)
  return <CheckoutStep step={step} onNext={() => useCheckoutStore.setState({ step: step + 1 })} />
}
```

**Correct (state of the component that owns the flow):**

```typescript
export function CheckoutPage() {
  const [step, setStep] = useState(1)
  return <CheckoutStep step={step} onNext={() => setStep(step + 1)} />
}
```

**Correct (many readers: one store for each mount, passed by context):**

```typescript
import { createStore, useStore, type StoreApi } from 'zustand'

interface CheckoutState {
  step: number
}

const CheckoutStoreContext = createContext<StoreApi<CheckoutState> | null>(null)

export function CheckoutProvider({ children }: { children: ReactNode }) {
  const [store] = useState(() => createStore<CheckoutState>()(() => ({ step: 1 })))
  return <CheckoutStoreContext value={store}>{children}</CheckoutStoreContext>
}

export function useCheckout<T>(selector: (state: CheckoutState) => T) {
  const store = useContext(CheckoutStoreContext)
  if (!store) throw new Error('useCheckout needs a CheckoutProvider')
  return useStore(store, selector)
}
```

- For another record on the same page, change the `key` of the component.
- With Cache Components in Next.js, a page that the user leaves is hidden and not unmounted. See `client-reset-hidden-state` in the `nextjs` skill.
- A cart, a draft and user preferences must survive. Keep them in a module-level store or on the server.

Reference: [React - preserving and resetting state](https://react.dev/learn/preserving-and-resetting-state) · [Zustand - initialize state with props](https://zustand.docs.pmnd.rs/learn/guides/initialize-state-with-props)
