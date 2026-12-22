import { expect, test } from 'vitest'
import { useFieldArray, useForm } from 'react-hook-form'
import { act, render } from '@testing-library/react'
import { type } from './harness'

test('remove then append in one handler, with registered inputs and typed values', async () => {
  let array: { remove: (index: number) => void; append: (row: { name: string }) => void }
  let read: () => { name: string }[] = () => []
  function Form() {
    const { control, register, getValues } = useForm<{ items: { name: string }[] }>({ defaultValues: { items: [{ name: 'a' }, { name: 'b' }] } })
    const fieldArray = useFieldArray({ control, name: 'items' })
    array = fieldArray
    read = () => getValues('items')
    return <>{fieldArray.fields.map((field, index) => <input key={field.id} {...register(`items.${index}.name`)} />)}</>
  }
  const view = render(<Form />)
  await type(view.container.querySelectorAll('input')[1], 'B')
  act(() => { array.remove(0); array.append({ name: 'c' }) })
  expect([...view.container.querySelectorAll('input')].map((input) => input.value)).toEqual(['B', 'c'])
  expect(read()).toEqual([{ name: 'B' }, { name: 'c' }])
})
