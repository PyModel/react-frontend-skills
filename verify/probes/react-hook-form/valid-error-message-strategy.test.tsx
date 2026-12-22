import { expect, test, vi } from 'vitest'
import { ErrorMessage, get, useForm } from 'react-hook-form'
import { fireEvent, render } from '@testing-library/react'
import { settle, type } from './harness'

type Values = { address: { street: string; city: string } }

test('errors.address is undefined without errors; ErrorMessage shows the nested message without a render of the form', async () => {
  let renders = 0
  function Form() {
    renders++
    const { control, register, handleSubmit } = useForm<Values>({ defaultValues: { address: { street: '', city: 'Oslo' } } })
    return (
      <form onSubmit={handleSubmit(() => {})}>
        <input {...register('address.street', { required: 'Street is required' })} />
        <ErrorMessage control={control} name="address.street" render={({ message }) => <p role="alert">{message}</p>} />
      </form>
    )
  }
  const view = render(<Form />)
  expect(view.container.querySelector('p')).toBeNull()
  const afterMount = renders
  await settle(() => { fireEvent.submit(view.container.querySelector('form')!) })
  expect(view.container.querySelector('p')!.textContent).toBe('Street is required')
  await type(view.container.querySelector('input')!, 'Main')
  expect(view.container.querySelector('p')).toBeNull()
  expect(renders).toBe(afterMount)
})

test('without control and FormProvider it throws; get reads a path; required: true has an empty message', async () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => {})
  expect(() => render(<ErrorMessage name="email" />)).toThrow()
  error.mockRestore()
  expect(get({ address: { street: { message: 'x' } } }, 'address.street.message')).toBe('x')
  let message: string | undefined = 'unset'
  function Form() {
    const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues: { email: '' } })
    message = errors.email?.message
    return <form onSubmit={handleSubmit(() => {})}><input {...register('email', { required: true })} /></form>
  }
  const view = render(<Form />)
  await settle(() => { fireEvent.submit(view.container.querySelector('form')!) })
  expect(message).toBe('')
})

test("render receives all messages with criteriaMode 'all', and name accepts root.serverError", async () => {
  for (const criteriaMode of ['all', 'firstError'] as const) {
    let messages: unknown
    let fail: () => void = () => {}
    function Form() {
      const { control, register, handleSubmit, setError } = useForm({ defaultValues: { code: 'x' }, criteriaMode })
      fail = () => setError('root.serverError', { message: 'Server down' })
      return (
        <form onSubmit={handleSubmit(() => {})}>
          <input {...register('code', { minLength: { value: 3, message: 'Too short' }, pattern: { value: /\d/, message: 'Add a digit' } })} />
          <ErrorMessage control={control} name="code" render={(data) => { messages = data.messages; return null }} />
          <ErrorMessage control={control} name="root.serverError" render={({ message }) => <p>{message}</p>} />
        </form>
      )
    }
    const view = render(<Form />)
    await settle(() => { fireEvent.submit(view.container.querySelector('form')!) })
    expect(messages).toEqual(criteriaMode === 'all' ? { minLength: 'Too short', pattern: 'Add a digit' } : undefined)
    await settle(() => fail())
    expect(view.container.querySelector('p')!.textContent).toBe('Server down')
    view.unmount()
  }
})
