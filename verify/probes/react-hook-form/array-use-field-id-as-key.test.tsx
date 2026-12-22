import { expect, test } from 'vitest'
import { useFieldArray, useForm } from 'react-hook-form'
import { act, render, screen } from '@testing-library/react'
import { type } from './harness'

const removeFirst = async (byId: boolean) => {
  let remove: (index: number) => void = () => {}
  let values: () => string[] = () => []
  function Form() {
    const { control, register, getValues } = useForm<{ items: { name: string }[] }>({ defaultValues: { items: [{ name: 'a' }, { name: 'b' }] } })
    const array = useFieldArray({ control, name: 'items' })
    remove = array.remove
    values = () => getValues('items').map(({ name }) => name)
    return (
      <>
        {array.fields.map((field, index) => (
          <div key={byId ? field.id : index}>
            <input {...register(`items.${index}.name`)} />
            <input aria-label="note" />
          </div>
        ))}
      </>
    )
  }
  const view = render(<Form />)
  const notes = screen.getAllByLabelText<HTMLInputElement>('note')
  notes[0].value = 'note a'
  notes[1].value = 'note b'
  await type(view.container.querySelectorAll('input')[2], 'B')
  act(() => remove(0))
  const inputs = [...view.container.querySelectorAll('input')].map((input) => input.value)
  view.unmount()
  return { inputs, values: values() }
}

test('with the index as key, the DOM state of the removed row moves to the next row', async () => {
  expect(await removeFirst(true)).toEqual({ inputs: ['B', 'note b'], values: ['B'] })
  const indexed = await removeFirst(false)
  expect(indexed).toEqual({ inputs: ['B', 'note a'], values: ['B'] })
})

test('with the index as key, the next row takes over the focus of the removed row', () => {
  for (const [byId, expected] of [[true, undefined], [false, 'b']] as const) {
    let remove: (index: number) => void = () => {}
    function Form() {
      const { control, register } = useForm({ defaultValues: { items: [{ name: 'a' }, { name: 'b' }] } })
      const array = useFieldArray({ control, name: 'items' })
      remove = array.remove
      return <>{array.fields.map((field, index) => <input key={byId ? field.id : index} {...register(`items.${index}.name`)} />)}</>
    }
    const view = render(<Form />)
    view.container.querySelector('input')!.focus()
    act(() => remove(0))
    expect((document.activeElement as HTMLInputElement).value).toBe(expected)
    view.unmount()
  }
})
