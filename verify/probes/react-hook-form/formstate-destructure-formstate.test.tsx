import { expect, test } from 'vitest'
import { useForm } from 'react-hook-form'
import { render, screen } from '@testing-library/react'
import { settle, type } from './harness'

const disabledAfterFirstChange = async (style: 'destructured' | 'property' | 'short-circuit') => {
  function Form() {
    const { register, formState } = useForm({ defaultValues: { email: '' }, mode: 'onChange' })
    let disabled: boolean
    if (style === 'destructured') {
      const { isDirty, isValid } = formState
      disabled = !isDirty || !isValid
    } else if (style === 'property') {
      const dirty = formState.isDirty
      const valid = formState.isValid
      disabled = !dirty || !valid
    } else disabled = !formState.isDirty || !formState.isValid
    return <><input {...register('email', { required: true })} /><button disabled={disabled}>Save</button></>
  }
  const view = render(<Form />)
  await settle()
  await type(view.container.querySelector('input')!, 'a')
  const result = screen.getByRole<HTMLButtonElement>('button').disabled
  view.unmount()
  return result
}

test('reading formState.x in render subscribes like destructuring; a read behind || does not happen in time', async () => {
  expect(await disabledAfterFirstChange('destructured')).toBe(false)
  expect(await disabledAfterFirstChange('property')).toBe(false)
  expect(await disabledAfterFirstChange('short-circuit')).toBe(true)
})
