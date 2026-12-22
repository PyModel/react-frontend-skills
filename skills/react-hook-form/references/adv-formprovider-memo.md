---
title: Keep the FormProvider Host Lean Before You Add memo
impact: LOW-MEDIUM
impactDescription: typing re-renders one leaf instead of every context consumer
tags: adv, FormProvider, memo, useFormState, react-compiler
---

## Keep the FormProvider Host Lean Before You Add memo

The component that calls `useForm` re-renders when a `formState` property that it reads changes. Its re-render also changes the context value, so every component that calls `useFormContext` re-renders, even inside `memo`. If the host reads no form state, typing re-renders neither the host nor the consumers. Read form state in the leaf that displays it.

**Incorrect (the host reads formState: every section re-renders, and memo cannot stop it):**

```tsx
type ProfileValues = { firstName: string; lastName: string }

function ProfileForm() {
  const methods = useForm<ProfileValues>({ defaultValues: { firstName: '', lastName: '' } })
  const { isDirty } = methods.formState

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(onSubmit)}>
        <NameSection />
        <button disabled={!isDirty}>Save</button>
      </form>
    </FormProvider>
  )
}

const NameSection = memo(function NameSection() {
  const { register } = useFormContext<ProfileValues>()
  return (
    <div>
      <label>First name <input {...register('firstName')} /></label>
      <label>Last name <input {...register('lastName')} /></label>
    </div>
  )
})
```

**Correct (only SaveButton re-renders):**

```tsx
type ProfileValues = { firstName: string; lastName: string }

function ProfileForm() {
  const methods = useForm<ProfileValues>({ defaultValues: { firstName: '', lastName: '' } })

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(onSubmit)}>
        <NameSection />
        <SaveButton />
      </form>
    </FormProvider>
  )
}

function SaveButton() {
  const { isDirty } = useFormState<ProfileValues>()
  return <button disabled={!isDirty}>Save</button>
}
```

**React Compiler:** read form state in nested components with `useFormState`, not with `useFormContext().formState`. The compiler memoizes `<FormProvider {...methods}>`, because `useForm` returns the same object on every render. The context then keeps the `formState` of the first render.

Reference: [FormProvider performance](https://react-hook-form.com/advanced-usage/formprovider-performance)
