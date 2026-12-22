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

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const unsubscribe = subscribe({
      formState: { values: true },
      callback: ({ values }) => {
        clearTimeout(timer)
        timer = setTimeout(() => saveDraft(values), 500)
      },
    })
    return unsubscribe // Keep the timer: a pending save still runs after unmount
  }, [subscribe])

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input aria-label="Title" {...register('title')} />
      <textarea aria-label="Body" {...register('body')} />
    </form>
  )
}
```

Add `name` to limit the subscription to some fields. In a compiled component, `watch` also makes React Compiler skip the component (see `sub-usewatch-over-watch`).

Reference: [subscribe](https://react-hook-form.com/docs/useform/subscribe)
