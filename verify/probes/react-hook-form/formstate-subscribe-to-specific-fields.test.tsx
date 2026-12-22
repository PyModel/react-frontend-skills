import { expect, test } from 'vitest'
import { useForm, useFormState, type Control } from 'react-hook-form'
import { render } from '@testing-library/react'
import { type } from './harness'

type Values = { password: string; passwordConfirm: string; email: string }

const renders = async (typeInto: keyof Values, options: { name?: 'password'; exact?: boolean }) => {
  let count = 0
  function Hint({ control }: { control: Control<Values> }) {
    count++
    const { dirtyFields, errors } = useFormState({ control, ...options })
    return <p>{String(dirtyFields.password)}{String(errors.password)}</p>
  }
  function Form() {
    const { control, register } = useForm<Values>({ defaultValues: { password: '', passwordConfirm: '', email: '' } })
    return <><input {...register('password')} /><input {...register('passwordConfirm')} /><input {...register('email')} /><Hint control={control} /></>
  }
  const view = render(<Form />)
  const before = count
  await type(view.container.querySelector(`[name=${typeInto}]`)!, 'a')
  view.unmount()
  return count - before
}

test('name limits the subscription, and exact keeps out fields that share the prefix', async () => {
  expect(await renders('email', {})).toBeGreaterThan(0)
  expect(await renders('email', { name: 'password' })).toBe(0)
  expect(await renders('passwordConfirm', { name: 'password' })).toBeGreaterThan(0)
  expect(await renders('passwordConfirm', { name: 'password', exact: true })).toBe(0)
  expect(await renders('password', { name: 'password', exact: true })).toBeGreaterThan(0)
})

test('the password hint is right with onChange; in onSubmit mode it praises an invalid password', async () => {
  for (const [mode, expected] of [['onChange', ''], ['onSubmit', 'Password looks good!']] as const) {
    function Hint({ control }: { control: Control<{ password: string }> }) {
      const { errors, dirtyFields } = useFormState({ control, name: 'password', exact: true })
      return <p>{dirtyFields.password && !errors.password ? 'Password looks good!' : null}</p>
    }
    function Form() {
      const { control, register } = useForm({ defaultValues: { password: '' }, mode })
      return <><input {...register('password', { minLength: 8 })} /><Hint control={control} /></>
    }
    const view = render(<Form />)
    await type(view.container.querySelector('input')!, 'a')
    expect(view.container.querySelector('p')!.textContent).toBe(expected)
    view.unmount()
  }
})

test('the name of a group covers its fields', async () => {
  let count = 0
  type Address = { address: { street: string }; other: string }
  function Group({ control }: { control: Control<Address> }) {
    count++
    return <p>{String(useFormState({ control, name: 'address' }).dirtyFields.address?.street)}</p>
  }
  function Form() {
    const { control, register } = useForm<Address>({ defaultValues: { address: { street: '' }, other: '' } })
    return <><input {...register('address.street')} /><input {...register('other')} /><Group control={control} /></>
  }
  const view = render(<Form />)
  const [street, other] = view.container.querySelectorAll('input')
  const before = count
  await type(other, 'x')
  expect(count).toBe(before)
  await type(street, 'x')
  expect(view.container.querySelector('p')!.textContent).toBe('true')
})
