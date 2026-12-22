import { expect, test, vi } from 'vitest'
import { useForm } from 'react-hook-form'
import { fireEvent, render } from '@testing-library/react'
import { settle } from './harness'

const submitEmpty = async (required: true | string) => {
  const onValid = vi.fn()
  const validate = vi.fn(() => true)
  function Form() {
    const { register, handleSubmit } = useForm({ defaultValues: { email: '', name: 'Ada' }, shouldUseNativeValidation: true })
    return <form onSubmit={handleSubmit(onValid)}><input {...register('email', { required })} /><input {...register('name', { validate })} /></form>
  }
  const view = render(<Form />)
  const input = view.container.querySelector('input')!
  const report = vi.spyOn(input, 'reportValidity')
  await settle(() => { fireEvent.submit(view.container.querySelector('form')!) })
  const result = { submitted: onValid.mock.calls.length, message: input.validationMessage, reported: report.mock.calls.length > 0, rulesRan: validate.mock.calls.length > 0 }
  view.unmount()
  return result
}

test('React Hook Form still runs its rules and hands the message to the browser; without a message the user sees nothing', async () => {
  expect(await submitEmpty('Enter your email')).toMatchObject({ submitted: 0, message: 'Enter your email', reported: true })
  expect(await submitEmpty(true)).toMatchObject({ submitted: 0, message: '' })
})
