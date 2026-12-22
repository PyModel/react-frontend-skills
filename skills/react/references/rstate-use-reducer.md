---
title: Use useReducer for Complex State Logic
impact: MEDIUM
impactDescription: clearer state transitions, easier testing
tags: state, useReducer, complex, actions
---

## Use useReducer for Complex State Logic

When state has multiple sub-values or complex update logic, useReducer provides clearer state transitions and easier testing.

**Incorrect (updates that belong together are spread over setters):**

```typescript
function ShoppingCart() {
  const [items, setItems] = useState([])
  const [total, setTotal] = useState(0)
  const [discount, setDiscount] = useState(0)
  const [loading, setLoading] = useState(false)

  function addItem(item) {
    setItems([...items, item])
    setTotal(total + item.price)
    // Easy to forget to update all related state
  }

  function applyDiscount(code) {
    setLoading(true)
    // Complex logic spread across multiple setters
  }
}
```

**Correct (useReducer for related state):**

```typescript
type CartState = {
  items: Item[]
  discount: number
}

type CartAction =
  | { type: 'ADD_ITEM'; item: Item }
  | { type: 'REMOVE_ITEM'; id: string }
  | { type: 'APPLY_DISCOUNT'; amount: number }

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'ADD_ITEM':
      return { ...state, items: [...state.items, action.item] }
    case 'REMOVE_ITEM':
      return { ...state, items: state.items.filter(item => item.id !== action.id) }
    case 'APPLY_DISCOUNT':
      return { ...state, discount: action.amount }
    default:
      // A type error here means that an action has no case
      action satisfies never
      throw new Error('Unknown cart action')
  }
}

function ShoppingCart({ suggestion }: { suggestion: Item }) {
  const [cart, dispatch] = useReducer(cartReducer, { items: [], discount: 0 })

  // Derived from state, so it is not stored: see rstate-derived-values
  const total = cart.items.reduce((sum, item) => sum + item.price, 0) - cart.discount

  return (
    <button onClick={() => dispatch({ type: 'ADD_ITEM', item: suggestion })}>
      Add {suggestion.name} (total: {total})
    </button>
  )
}
// All state transitions in one pure function, testable without React
```

Keep the reducer pure: React can call it more than once per action. Send requests from event handlers or Actions, not from the reducer.

Reference: [Extracting State Logic into a Reducer](https://react.dev/learn/extracting-state-logic-into-a-reducer)
