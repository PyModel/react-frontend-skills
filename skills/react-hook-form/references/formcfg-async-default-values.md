---
title: Load Server Data Through defaultValues or values
impact: HIGH
impactDescription: prevents a late response from overwriting what the user typed
tags: formcfg, async, default-values, values, data-fetching
---

## Load Server Data Through defaultValues or values

An effect that fetches and calls `reset()` lets the user type before the data arrives, and then overwrites the input. Pass an async function to `defaultValues`: `formState.isLoading` is `true` until it resolves. If another library already fetches the data, pass the result to `values`.

**Incorrect (isLoading is always false, and the response overwrites user input):**

```tsx
function EditUserForm({ userId }: { userId: string }) {
  const { register, reset, handleSubmit, formState: { isLoading } } = useForm({
    defaultValues: { email: '', name: '' },
  })

  useEffect(() => {
    fetchUser(userId).then((user) => reset(user))
  }, [userId, reset])

  if (isLoading) return <Spinner />

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <label>Email <input {...register('email')} /></label>
      <label>Name <input {...register('name')} /></label>
    </form>
  )
}
```

**Correct (async defaultValues):**

```tsx
function EditUserForm({ userId }: { userId: string }) {
  const { register, handleSubmit, formState: { isLoading } } = useForm({
    // A rejected promise leaves isLoading true: catch the error in fetchUser or here
    defaultValues: async () => {
      const { email, name } = await fetchUser(userId)
      return { email, name }
    },
  })

  if (isLoading) return <Spinner />

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <label>Email <input {...register('email')} /></label>
      <label>Name <input {...register('name')} /></label>
    </form>
  )
}

// The function runs once per mount: the key loads the next user
const EditUserPage = ({ userId }: { userId: string }) => <EditUserForm key={userId} userId={userId} />
```

**Correct (data from a query library):**

```tsx
function EditUserForm({ user }: { user: User | undefined }) {
  const { register, handleSubmit } = useForm({
    defaultValues: { email: '', name: '' },
    values: user, // Updates the form when user changes
    resetOptions: { keepDirtyValues: true }, // A background refetch keeps what the user typed
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <label>Email <input {...register('email')} /></label>
      <label>Name <input {...register('name')} /></label>
    </form>
  )
}
```

Reference: [useForm - defaultValues](https://react-hook-form.com/docs/useform)
