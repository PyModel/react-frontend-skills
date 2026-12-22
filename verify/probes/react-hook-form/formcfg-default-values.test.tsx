import { expect, test, vi } from 'vitest'
import { Controller, useForm } from 'react-hook-form'
import { act, render } from '@testing-library/react'
import { type } from './harness'

const run = async (withDefaults: boolean) => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => {})
  let form: { reset: (values?: { name: string; city: string }) => void; getValues: () => unknown; isDirty: boolean }
  function Form() {
    const { control, register, reset, getValues, formState: { isDirty } } = useForm<{ name: string; city: string }>(withDefaults ? { defaultValues: { name: '', city: '' } } : {})
    form = { reset, getValues, isDirty }
    return (
      <>
        <input {...register('name')} />
        <Controller control={control} name="city" render={({ field }) => <input {...field} />} />
      </>
    )
  }
  const view = render(<Form />)
  const [name, city] = view.container.querySelectorAll('input')
  await type(city, 'Oslo')
  await type(city, '')
  await type(name, 'a')
  await type(name, '')
  const dirtyAfterClearing = form!.isDirty
  act(() => form!.reset({ name: 'Ada', city: 'Rome' }))
  await type(name, 'x')
  act(() => form!.reset())
  const warned = error.mock.calls.some(([message]) => String(message).includes('uncontrolled'))
  const afterReset = form!.getValues()
  view.unmount()
  error.mockRestore()
  return { warned, dirtyAfterClearing, afterReset }
}

test('without defaultValues a controlled input starts uncontrolled and an emptied field stays dirty; reset(user) makes user the new defaults', async () => {
  const user = { name: 'Ada', city: 'Rome' }
  expect(await run(false)).toEqual({ warned: true, dirtyAfterClearing: true, afterReset: user })
  expect(await run(true)).toEqual({ warned: false, dirtyAfterClearing: false, afterReset: user })
})
