---
title: Use subscribe for Side Effects, Not watch in useEffect
impact: HIGH
impactDescription: autosave and analytics run without re-rendering the form
tags: sub, subscribe, useEffect, autosave, side-effects
---

## Use subscribe for Side Effects, Not watch in useEffect

`watch()` exists to render values. When only an effect needs them, it re-renders the whole form on every keystroke for nothing. `subscribe` calls your function when the form changes, and renders nothing.

**Incorrect (every keystroke re-renders the form, and saves):**

```tsx
function DraftForm() {
  const { register, handleSubmit, watch } = useForm<DraftValues>({ defaultValues: { title: '', body: '' } })
  const values = watch()

  useEffect(() => {
    saveDraft(values)
  }, [values])

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input aria-label="Title" {...register('title')} />
      <textarea aria-label="Body" {...register('body')} />
    </form>
  )
}
```

**Correct (no render, and one save after the user pauses, also if the form unmounts):**

```tsx
function DraftForm() {
  const { register, handleSubmit, subscribe } = useForm<DraftValues>({ defaultValues: { title: '', body: '' } })
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  // The cleanup only unsubscribes: a pending save still runs after unmount
  useEffect(() => subscribe({
    formState: { values: true },
    callback: ({ values }) => {
      clearTimeout(timer.current)
      timer.current = setTimeout(() => saveDraft(values), 500)
    },
  }), [subscribe])

  const submit = handleSubmit((values) => {
    clearTimeout(timer.current) // or the draft is saved again after the submit
    return onSubmit(values)
  })

  return (
    <form onSubmit={submit}>
      <input aria-label="Title" {...register('title')} />
      <textarea aria-label="Body" {...register('body')} />
    </form>
  )
}
```

Add `name` to limit the subscription to some fields. In a compiled component, `watch` also makes React Compiler skip the component (see `sub-usewatch-over-watch`).

Reference: [subscribe](https://react-hook-form.com/docs/useform/subscribe)
