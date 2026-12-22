---
title: Use Render Props for Inversion of Control
impact: LOW-MEDIUM
impactDescription: flexible rendering, shared logic
tags: comp, render-props, inversion-of-control, pattern
---

## Use Render Props for Inversion of Control

A render prop lets a component own state or iteration while the caller decides what to render. Use one when the component must pass data back into the caller's JSX. To share only logic, write a custom Hook. To fill a slot that needs no data, pass `children`.

**Incorrect (fixed rendering in a reusable component):**

```typescript
function SelectableList({ products }: { products: Product[] }) {
  const [selectedId, setSelectedId] = useState<string>()

  return (
    <ul>
      {products.map(product => (
        <li key={product.id}>
          <button type="button" onClick={() => setSelectedId(product.id)}>
            {product.name} {selectedId === product.id && '✓'}
          </button>
        </li>
      ))}
    </ul>
  )
}
// Every caller gets the same row, and only for products
```

**Correct (the list owns the selection, the caller renders the row):**

```typescript
function SelectableList<T extends { id: string }>({
  items,
  renderItem
}: {
  items: T[]
  renderItem: (item: T, isSelected: boolean) => ReactNode
}) {
  const [selectedId, setSelectedId] = useState<string>()

  return (
    <ul>
      {items.map(item => (
        <li key={item.id}>
          <button type="button" aria-pressed={item.id === selectedId} onClick={() => setSelectedId(item.id)}>
            {renderItem(item, item.id === selectedId)}
          </button>
        </li>
      ))}
    </ul>
  )
}

// Usage - item is typed from the array
<SelectableList
  items={products}
  renderItem={(product, isSelected) => (
    <ProductRow product={product} highlighted={isSelected} />
  )}
/>
```

**Alternative (custom Hook when the caller also owns the markup):**

```typescript
function useSelection() {
  const [selectedId, setSelectedId] = useState<string>()
  return { select: setSelectedId, isSelected: (id: string) => id === selectedId }
}
```

Reference: [Passing data with a render prop](https://react.dev/reference/react/cloneElement#passing-data-with-a-render-prop)
