import { expect, test } from 'vitest'
import { useForm } from 'react-hook-form'
import { act, fireEvent, render } from '@testing-library/react'
import { settle, type, wait } from './harness'

test('delayError waits after the last change; a correction in time shows nothing, and an error disappears at once', async () => {
  function Form() {
    const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues: { query: '' }, mode: 'onChange', delayError: 500 })
    return (
      <form onSubmit={handleSubmit(() => {})}>
        <input {...register('query', { minLength: { value: 3, message: 'Min 3' } })} />
        <p>{errors.query?.message ?? 'none'}</p>
      </form>
    )
  }
  const view = render(<Form />)
  const input = view.container.querySelector('input')!
  const text = () => view.container.querySelector('p')!.textContent
  await type(input, 'a')
  await type(input, 'ab')
  expect(text()).toBe('none')
  await type(input, 'abc')
  await act(() => wait(600))
  expect(text()).toBe('none')
  await type(input, 'ab')
  expect(text()).toBe('none')
  await act(() => wait(600))
  expect(text()).toBe('Min 3')
  await type(input, 'abc')
  expect(text()).toBe('none')
  await type(input, 'ab')
  await settle(() => { fireEvent.submit(view.container.querySelector('form')!) })
  expect(text()).toBe('Min 3')
})
