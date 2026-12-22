---
title: Provide Complete Default Objects for Field Array Operations
impact: HIGH
impactDescription: prevents submitted rows with missing properties
tags: array, useFieldArray, append, default-values
---

## Provide Complete Default Objects for Field Array Operations

Pass a complete row to `append()`, `prepend()`, `insert()` and `update()`. A property that you omit, and that has no registered input, is missing from the submitted data. With typed form values, TypeScript reports the omission.

**Incorrect (the submitted row has no dueDate):**

```tsx
function TasksForm() {
  const { control, register } = useForm<{ tasks: Task[] }>({ defaultValues: { tasks: [] } })
  const { fields, append } = useFieldArray({ control, name: 'tasks' })

  return (
    <div>
      {fields.map((field, index) => (
        <div key={field.id}>
          <input aria-label={`Title ${index + 1}`} {...register(`tasks.${index}.title`)} />
          <input aria-label={`Priority ${index + 1}`} {...register(`tasks.${index}.priority`)} />
        </div>
      ))}
      <button type="button" onClick={() => append({})}>Add Task</button>
    </div>
  )
}
```

**Correct (complete object with all fields):**

```tsx
function TasksForm() {
  const { control, register } = useForm<{ tasks: Task[] }>({ defaultValues: { tasks: [] } })
  const { fields, append } = useFieldArray({ control, name: 'tasks' })

  const addTask = () => {
    append({
      title: '',
      priority: 'medium',
      dueDate: null,
    })
  }

  return (
    <div>
      {fields.map((field, index) => (
        <div key={field.id}>
          <input aria-label={`Title ${index + 1}`} {...register(`tasks.${index}.title`)} />
          <select aria-label={`Priority ${index + 1}`} {...register(`tasks.${index}.priority`)}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
      ))}
      <button type="button" onClick={addTask}>Add Task</button>
    </div>
  )
}
```

Reference: [useFieldArray](https://react-hook-form.com/docs/usefieldarray)
