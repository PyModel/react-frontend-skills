import { expect, test } from 'vitest'
import { useForm, useFormState, type Control } from 'react-hook-form'
import { render } from '@testing-library/react'
import { type } from './harness'

const hostRenders = async (inHost: boolean) => {
  let count = 0
  const Indicator = ({ control }: { control: Control<{ email: string }> }) => <p>{useFormState({ control }).isDirty ? 'Unsaved' : 'Saved'}</p>
  function Form() {
    count++
    const { control, register, formState } = useForm({ defaultValues: { email: '' } })
    return <><input {...register('email')} />{inHost ? <p>{formState.isDirty ? 'Unsaved' : 'Saved'}</p> : <Indicator control={control} />}</>
  }
  const view = render(<Form />)
  const before = count
  await type(view.container.querySelector('input')!, 'a')
  const text = view.container.textContent
  view.unmount()
  return [count - before > 0, text]
}

test('useFormState in a child updates the child without a render of the form', async () => {
  expect(await hostRenders(true)).toEqual([true, 'Unsaved'])
  expect(await hostRenders(false)).toEqual([false, 'Unsaved'])
})
