import { expect, test, vi } from 'vitest'
import { useForm } from 'react-hook-form'
import { fireEvent, render } from '@testing-library/react'
import { settle } from './harness'

test('with a resolver, the rules passed to register do not run', async () => {
  const onValid = vi.fn()
  const rule = vi.fn(() => 'never valid')
  function Form() {
    const { register, handleSubmit } = useForm({ defaultValues: { email: '' }, resolver: async (values) => ({ values, errors: {} }) })
    return <form onSubmit={handleSubmit(onValid)}><input {...register('email', { required: true, validate: rule })} /></form>
  }
  const view = render(<Form />)
  await settle(() => { fireEvent.submit(view.container.querySelector('form')!) })
  expect(onValid).toHaveBeenCalledTimes(1)
  expect(rule).not.toHaveBeenCalled()
})
