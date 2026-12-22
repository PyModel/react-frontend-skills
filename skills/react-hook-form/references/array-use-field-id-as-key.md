---
title: Use field.id as Key in useFieldArray Maps
impact: MEDIUM-HIGH
impactDescription: keeps focus and local state with the right row
tags: array, useFieldArray, key, react-key
---

## Use field.id as Key in useFieldArray Maps

`useFieldArray` generates a unique `id` for each row. With the array index as key, React keeps the DOM elements and the component state at their position when a row is removed, inserted or moved. React Hook Form corrects the registered values, but focus, open menus, uncontrolled inputs and local state stay with the wrong row.

**Incorrect (after a removal, the next row takes over focus and local state):**

```tsx
function IngredientsForm() {
  const { control, register } = useForm({ defaultValues: { ingredients: [{ name: '' }] } })
  const { fields, append, remove } = useFieldArray({ control, name: 'ingredients' })

  return (
    <div>
      {fields.map((field, index) => (
        <div key={index}>
          <input aria-label={`Ingredient ${index + 1}`} {...register(`ingredients.${index}.name`)} />
          <button type="button" onClick={() => remove(index)}>Remove</button>
        </div>
      ))}
      <button type="button" onClick={() => append({ name: '' })}>Add</button>
    </div>
  )
}
```

**Correct (field.id ensures stable identity):**

```tsx
function IngredientsForm() {
  const { control, register } = useForm({ defaultValues: { ingredients: [{ name: '' }] } })
  const { fields, append, remove } = useFieldArray({ control, name: 'ingredients' })

  return (
    <div>
      {fields.map((field, index) => (
        <div key={field.id}>
          <input aria-label={`Ingredient ${index + 1}`} {...register(`ingredients.${index}.name`)} />
          <button type="button" onClick={() => remove(index)}>Remove</button>
        </div>
      ))}
      <button type="button" onClick={() => append({ name: '' })}>Add</button>
    </div>
  )
}
```

Reference: [useFieldArray](https://react-hook-form.com/docs/usefieldarray)
