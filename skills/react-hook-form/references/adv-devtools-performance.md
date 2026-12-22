---
title: Disable DevTools in Production and During Performance Testing
impact: LOW
impactDescription: eliminates DevTools overhead during profiling
tags: adv, devtools, performance, debugging
---

## Disable DevTools in Production and During Performance Testing

`DevTool` ships with React Hook Form as `react-hook-form/devtools`. It subscribes to the whole form state and re-renders on every change. Load it in development only, and remove it while you profile.

**Incorrect (users download and run the DevTools):**

```tsx
import { DevTool } from 'react-hook-form/devtools'

function ProfileForm() {
  const { control, register, handleSubmit } = useForm({ defaultValues: { email: '' } })

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)}>
        <label>Email <input {...register('email')} /></label>
      </form>
      <DevTool control={control} />
    </>
  )
}
```

**Correct (loaded only in development):**

```tsx
type ProfileValues = { email: string }

const DevTool = lazy(() =>
  import('react-hook-form/devtools').then((module) => ({ default: module.DevTool<ProfileValues> }))
)

function ProfileForm() {
  const { control, register, handleSubmit } = useForm<ProfileValues>({ defaultValues: { email: '' } })

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)}>
        <label>Email <input {...register('email')} /></label>
      </form>
      {/* Outside the form: Enter in its filter would submit yours */}
      {process.env.NODE_ENV === 'development' && (
        <Suspense fallback={null}>
          <DevTool control={control} />
        </Suspense>
      )}
    </>
  )
}
```

Reference: [React Hook Form DevTools](https://react-hook-form.com/dev-tools)
