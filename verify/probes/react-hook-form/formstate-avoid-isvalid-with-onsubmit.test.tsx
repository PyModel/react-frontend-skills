import { expect, test, vi } from 'vitest'
import { useForm } from 'react-hook-form'
import { render } from '@testing-library/react'
import { settle, type } from './harness'

const validations = async (readIsValid: boolean) => {
  const resolver = vi.fn(async (values: { email: string }) => ({ values, errors: {} }))
  function Form() {
    const { register, formState } = useForm({ defaultValues: { email: '' }, resolver })
    if (readIsValid) void formState.isValid
    return <input {...register('email')} />
  }
  const view = render(<Form />)
  await settle()
  const onMount = resolver.mock.calls.length
  await type(view.container.querySelector('input')!, 'a')
  await type(view.container.querySelector('input')!, 'ab')
  view.unmount()
  return [onMount > 0, resolver.mock.calls.length - onMount]
}

test('reading isValid runs the resolver on mount and on every change, although mode is onSubmit', async () => {
  expect(await validations(false)).toEqual([false, 0])
  const [onMount, onChange] = await validations(true)
  expect(onMount).toBe(true)
  expect(onChange).toBeGreaterThanOrEqual(2)
})
