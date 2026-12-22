---
title: Test Forms Through the UI and Wrap Field Components in FormProvider
impact: LOW-MEDIUM
impactDescription: tests fail when the user's form breaks, not when its internals change
tags: adv, testing, FormProvider, vitest, react-testing-library
---

## Test Forms Through the UI and Wrap Field Components in FormProvider

Render the form, use it as a user does, and assert on messages and on the submitted values. `useForm` needs no provider. Only a component that calls `useFormContext` needs one: `FormProvider`. The matchers `toHaveTextContent` and `toHaveValue` come from `@testing-library/jest-dom/vitest`, imported in a setup file.

**Incorrect (tests React Hook Form itself: labels, rules and messages stay untested):**

```tsx
import { act, renderHook } from '@testing-library/react'
import { expect, test } from 'vitest'

test('form submits correctly', () => {
  const { result } = renderHook(() => useForm<{ email: string }>())
  act(() => result.current.setValue('email', 'ada@example.com'))
  expect(result.current.getValues('email')).toBe('ada@example.com')
})
```

**Correct (test the form that the user sees):**

```tsx
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'

test('requires an email and submits it', async () => {
  const user = userEvent.setup()
  const onSave = vi.fn()
  render(<EmailForm onSave={onSave} />)

  await user.click(screen.getByRole('button', { name: 'Save' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Email is required')

  await user.type(screen.getByLabelText('Email'), 'ada@example.com')
  await user.click(screen.getByRole('button', { name: 'Save' }))
  await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1)) // handleSubmit is asynchronous
  // Read the first argument: handleSubmit passes the event as the second
  expect(onSave.mock.calls[0]?.[0]).toEqual({ email: 'ada@example.com' })
})
```

**Correct (a field component that reads the form from context):**

```tsx
import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'

function FormWrapper({ children }: { children: ReactNode }) {
  const methods = useForm({ defaultValues: { email: 'ada@example.com' } })
  return <FormProvider {...methods}>{children}</FormProvider>
}

test('shows the default value', () => {
  render(<EmailField />, { wrapper: FormWrapper })
  expect(screen.getByLabelText('Email')).toHaveValue('ada@example.com')
})
```

Reference: [Testing forms](https://react-hook-form.com/advanced-usage/testing)
