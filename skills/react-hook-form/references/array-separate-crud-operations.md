---
title: Use One Field Array Operation per Change
impact: MEDIUM
impactDescription: prevents moved rows and wrong indexes
tags: array, useFieldArray, update, remove, setValue
---

## Use One Field Array Operation per Change

Each operation changes the indexes that the next one uses. `remove` followed by `append` moves the row to the end, and a loop of `remove(index)` calls removes the wrong rows. Use the single operation that describes the change.

**Incorrect (the replacement jumps to the end, and the loop removes the wrong rows):**

```typescript
const { control } = useForm<{ items: Item[] }>({ defaultValues: { items: [] } })
const { remove, append } = useFieldArray({ control, name: 'items' })

const replaceItem = (index: number, item: Item) => {
  remove(index)
  append(item)
}

const removeItems = (indexes: number[]) => {
  for (const index of indexes) remove(index) // The later indexes have shifted
}
```

**Correct (one operation, one render):**

```typescript
const { control } = useForm<{ items: Item[] }>({ defaultValues: { items: [] } })
const { remove, update } = useFieldArray({ control, name: 'items' })

const replaceItem = (index: number, item: Item) => update(index, item)

const removeItems = (indexes: number[]) => remove(indexes)
```

- `append`, `prepend` and `insert` accept an array of rows.
- `update` gives the row a new `id`, so its inputs remount and lose focus. To change one field of a row, call ``setValue(`items.${index}.name`, value)``.

Reference: [useFieldArray](https://react-hook-form.com/docs/usefieldarray)
