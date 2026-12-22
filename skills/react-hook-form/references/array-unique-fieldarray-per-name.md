---
title: Use Single useFieldArray Instance Per Field Name
impact: MEDIUM-HIGH
impactDescription: prevents a second list that never updates
tags: array, useFieldArray, instance, useWatch
---

## Use Single useFieldArray Instance Per Field Name

Each `useFieldArray` call keeps its own `fields` state. When one instance appends or removes a row, another instance with the same `name` does not see it. Keep one instance, and read the rows elsewhere with `useWatch`.

**Incorrect (the summary stays at the old count):**

```tsx
type OrderValues = { items: { name: string }[] }

function ItemsList({ control }: { control: Control<OrderValues> }) {
  const { append } = useFieldArray({ control, name: 'items' })
  return <button type="button" onClick={() => append({ name: '' })}>Add item</button>
}

function ItemsSummary({ control }: { control: Control<OrderValues> }) {
  const { fields } = useFieldArray({ control, name: 'items' })
  return <p>Total items: {fields.length}</p>
}
```

**Correct (one instance, and useWatch to read):**

```tsx
type OrderValues = { items: { name: string }[] }

function ItemsList({ control }: { control: Control<OrderValues> }) {
  const { append } = useFieldArray({ control, name: 'items' })
  return <button type="button" onClick={() => append({ name: '' })}>Add item</button>
}

function ItemsSummary({ control }: { control: Control<OrderValues> }) {
  const count = useWatch({ control, name: 'items', compute: (items) => items.length })
  return <p>Total items: {count}</p>
}
```

Reference: [useFieldArray](https://react-hook-form.com/docs/usefieldarray)
