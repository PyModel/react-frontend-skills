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
  const { register, watch } = useForm<DraftValues>({ defaultValues: { title: '', body: '' } })
  const values = watch()

  useEffect(() => {
    saveDraft(values)
  }, [values])

  return (
    <form>
      <input {...register('title')} />
      <textarea {...register('body')} />
    </form>
  )
}
```

**Correct (no render, and one save after the user pauses):**

```tsx
function DraftForm() {
  const { register, subscribe } = useForm<DraftValues>({ defaultValues: { title: '', body: '' } })

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const unsubscribe = subscribe({
      formState: { values: true },
      callback: ({ values }) => {
        clearTimeout(timer)
        timer = setTimeout(() => saveDraft(values), 500)
      },
    })
    return () => {
      clearTimeout(timer)
      unsubscribe()
    }
  }, [subscribe])

  return (
    <form>
      <input {...register('title')} />
      <textarea {...register('body')} />
    </form>
  )
}
```

Add `name` to limit the subscription to some fields. In a compiled component, `watch` also makes React Compiler skip the component (see `sub-usewatch-over-watch`).

Reference: [subscribe](https://react-hook-form.com/docs/useform/subscribe)
