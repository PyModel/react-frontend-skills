import { expect, test, vi } from 'vitest'
import { useController, useForm } from 'react-hook-form'
import { fireEvent, render } from '@testing-library/react'
import { settle } from './harness'

const submitEmpty = async (registerAgain: boolean) => {
  const onValid = vi.fn()
  function Form() {
    const { control, register, handleSubmit } = useForm<{ email: string }>({ defaultValues: { email: '' } })
    const { field } = useController({ control, name: 'email', rules: { required: true } })
    return (
      <form onSubmit={handleSubmit(onValid)}>
        <input {...field} {...(registerAgain ? register('email') : {})} />
      </form>
    )
  }
  const view = render(<Form />)
  await settle(() => { fireEvent.submit(view.container.querySelector('form')!) })
  view.unmount()
  return onValid.mock.calls.length
}

test('register on a controlled field removes the rules of useController', async () => {
  expect(await submitEmpty(false)).toBe(0)
  expect(await submitEmpty(true)).toBe(1)
})
