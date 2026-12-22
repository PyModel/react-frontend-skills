import { expect, test, vi } from 'vitest'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { fireEvent, render } from '@testing-library/react'
import { z } from 'zod'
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

test('the refine on the object reports a missing street together with an invalid email', async () => {
  const schema = z.object({ email: z.email('Invalid email'), billingAddressSame: z.boolean(), billingStreet: z.string().optional() })
    .refine((data) => data.billingAddressSame || data.billingStreet, { error: 'Street required', path: ['billingStreet'] })
  function Form() {
    const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema), defaultValues: { email: 'x', billingAddressSame: false, billingStreet: '' } })
    return <form onSubmit={handleSubmit(() => {})}><input {...register('email')} /><input {...register('billingStreet')} /><p>{errors.email?.message} {errors.billingStreet?.message}</p></form>
  }
  const view = render(<Form />)
  await settle(() => { fireEvent.submit(view.container.querySelector('form')!) })
  expect(view.container.querySelector('p')!.textContent).toBe('Invalid email Street required')
})
