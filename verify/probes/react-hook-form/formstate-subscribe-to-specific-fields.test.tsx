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
