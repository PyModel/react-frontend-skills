import '@testing-library/jest-dom/vitest'
import type { ReactNode } from 'react'
import { FormProvider, useForm, useFormContext } from 'react-hook-form'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import './harness'

function EmailForm({ onSave }: { onSave: (values: { email: string }) => void }) {
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues: { email: '' } })
  return (
    <form onSubmit={handleSubmit(onSave)}>
      <label htmlFor="email">Email</label>
      <input id="email" {...register('email', { required: 'Email is required' })} />
      {errors.email && <p role="alert">{errors.email.message}</p>}
      <button>Save</button>
    </form>
  )
}
function EmailField() {
  const { register } = useFormContext<{ email: string }>()
  return <label>Email <input {...register('email')} /></label>
}
function FormWrapper({ children }: { children: ReactNode }) {
  const methods = useForm({ defaultValues: { email: 'ada@example.com' } })
  return <FormProvider {...methods}>{children}</FormProvider>
}

test('requires an email and submits it', async () => {
  const user = userEvent.setup()
  const onSave = vi.fn()
  render(<EmailForm onSave={onSave} />)
  await user.click(screen.getByRole('button', { name: 'Save' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Email is required')
  await user.type(screen.getByLabelText('Email'), 'ada@example.com')
  await user.click(screen.getByRole('button', { name: 'Save' }))
  await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1))
  expect(onSave.mock.calls[0]?.[0]).toEqual({ email: 'ada@example.com' })
  expect(onSave.mock.calls[0]).toHaveLength(2)
})

test('a context field works in FormProvider and throws without it', () => {
  render(<EmailField />, { wrapper: FormWrapper })
  expect(screen.getByLabelText('Email')).toHaveValue('ada@example.com')
  const error = vi.spyOn(console, 'error').mockImplementation(() => {})
  expect(() => render(<EmailField />)).toThrow()
  error.mockRestore()
})
