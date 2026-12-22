import { expect, test, vi } from 'vitest'
import { startTransition, useActionState, useMemo } from 'react'
import { useForm, type FieldErrors } from 'react-hook-form'
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react'
import { settle, type } from './harness'

test('handleSubmit returns a function; its promise has the result, undefined when invalid, and rejects when onValid throws', async () => {
  const { result } = renderHook(() => {
    const form = useForm({ defaultValues: { email: '' } })
    form.register('email', { required: true })
    return form
  })
  const createUser = vi.fn(async (values: { email: string }) => ({ id: 1, ...values }))
  const submit = result.current.handleSubmit(createUser)
  expect(typeof submit).toBe('function')
  await act(async () => expect(await submit()).toBeUndefined())
  expect(createUser).not.toHaveBeenCalled()
  act(() => result.current.setValue('email', 'a@example.com'))
  await act(async () => expect(await submit()).toEqual({ id: 1, email: 'a@example.com' }))
  await act(async () => { await expect(result.current.handleSubmit(() => { throw new Error('down') })()).rejects.toThrow('down') })
})

test('client errors stop the action; its field errors reach formState through the errors option and clear on edit', async () => {
  type State = { fieldErrors: { email?: string } }
  type Values = { email: string }
  const action = vi.fn(async (_previous: State, _input: unknown): Promise<State> => ({ fieldErrors: { email: 'In use' } }))
  const initialState: State = { fieldErrors: {} }
  function Form() {
    const [state, submitAction] = useActionState(action, initialState)
    const errors = useMemo<FieldErrors<Values>>(() => (state.fieldErrors.email ? { email: { type: 'server', message: state.fieldErrors.email } } : {}), [state])
    const form = useForm<Values>({ defaultValues: { email: '' }, errors })
    return (
      <form aria-label="signup" onSubmit={form.handleSubmit((values) => startTransition(() => submitAction(values)))}>
        <input {...form.register('email', { required: 'Required' })} />
        <p>{form.formState.errors.email?.message ?? 'no error'}</p>
      </form>
    )
  }
  const view = render(<Form />)
  const input = view.container.querySelector('input')!
  await settle(() => { fireEvent.submit(screen.getByRole('form')) })
  screen.getByText('Required')
  expect(action).not.toHaveBeenCalled()
  await type(input, 'a@example.com')
  await settle(() => { fireEvent.submit(screen.getByRole('form')) })
  screen.getByText('In use')
  expect(action.mock.calls[0][1]).toEqual({ email: 'a@example.com' })
  await type(input, 'b@example.com')
  screen.getByText('no error')
})

test('a new errors object on every render renders without end; a stable one does not', async () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => {})
  const rendersWith = async (stable: boolean) => {
    const same: FieldErrors<{ email: string }> = { email: { type: 'server', message: 'In use' } }
    let renders = 0
    function Form() {
      renders++
      const { register, formState } = useForm<{ email: string }>({ defaultValues: { email: '' }, errors: stable || renders > 200 ? same : { ...same } })
      return <><input {...register('email')} />{formState.errors.email?.message}</>
    }
    const view = render(<Form />)
    await settle()
    view.unmount()
    return renders
  }
  expect(await rendersWith(true)).toBeLessThan(10)
  expect(await rendersWith(false)).toBeGreaterThan(200) // The probe itself stops the loop there
  error.mockRestore()
})
