import { expect, test, vi } from 'vitest'
import { useForm, type UseFormProps } from 'react-hook-form'
import { fireEvent, render } from '@testing-library/react'
import { settle, type } from './harness'

type Values = { email: string; name: string }

const trace = async (options: UseFormProps<Values>, submitFirst = false) => {
  const validate = vi.fn(() => true)
  function Form() {
    const { register, handleSubmit } = useForm<Values>({ defaultValues: { email: '', name: '' }, ...options })
    return (
      <form onSubmit={handleSubmit(() => {})}>
        <input {...register('email', { validate })} />
        <input {...register('name', { required: true })} />
      </form>
    )
  }
  const view = render(<Form />)
  const email = view.container.querySelector('input')!
  if (submitFirst) await settle(() => { fireEvent.submit(view.container.querySelector('form')!) })
  const counts: number[] = []
  for (const step of [() => type(email, 'a'), () => settle(() => { fireEvent.blur(email) }), () => type(email, 'ab')]) {
    validate.mockClear()
    await step()
    counts.push(validate.mock.calls.length)
  }
  view.unmount()
  return counts // validations on: first change, first blur, second change
}

test('mode decides before the first submit; onTouched validates on the first blur and then on every change', async () => {
  expect(await trace({ mode: 'onSubmit' })).toEqual([0, 0, 0])
  expect(await trace({ mode: 'onChange' })).toEqual([1, 0, 1])
  expect(await trace({ mode: 'onBlur' })).toEqual([0, 1, 0])
  expect(await trace({ mode: 'onTouched' })).toEqual([0, 1, 1])
})

test('reValidateMode decides after a submit, also for a field without an error', async () => {
  expect(await trace({}, true)).toEqual([1, 0, 1])
  expect(await trace({ reValidateMode: 'onBlur' }, true)).toEqual([0, 1, 0])
  expect(await trace({ reValidateMode: 'onSubmit' }, true)).toEqual([0, 0, 0])
})

test("mode 'all' keeps validating on blur and change after a submit, whatever reValidateMode says", async () => {
  expect(await trace({ mode: 'all', reValidateMode: 'onSubmit' }, true)).toEqual([1, 1, 1])
})

test("reValidateMode 'onBlur' validates on every blur, also when nothing changed", async () => {
  const resolver = vi.fn(async (values: { email: string }) => ({ values, errors: {} }))
  function Form() {
    const { register, handleSubmit } = useForm({ defaultValues: { email: '' }, resolver, reValidateMode: 'onBlur' })
    return <form onSubmit={handleSubmit(() => {})}><input {...register('email')} /></form>
  }
  const view = render(<Form />)
  await settle(() => { fireEvent.submit(view.container.querySelector('form')!) })
  resolver.mockClear()
  for (let i = 0; i < 2; i++) await settle(() => { fireEvent.blur(view.container.querySelector('input')!) })
  expect(resolver).toHaveBeenCalledTimes(2)
})
