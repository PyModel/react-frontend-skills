import { expect, test } from 'vitest'
import { useFieldArray, useForm } from 'react-hook-form'
import { act, render } from '@testing-library/react'
import './harness'

test('append({}) stores a row whose unrendered properties are missing', () => {
  let append: (row: Record<string, unknown>) => void = () => {}
  let read: () => unknown = () => {}
  function Form() {
    const { control, register, getValues } = useForm<{ tasks: Record<string, unknown>[] }>({ defaultValues: { tasks: [] } })
    const array = useFieldArray({ control, name: 'tasks' })
    append = array.append
    read = () => getValues('tasks')
    return <>{array.fields.map((field, index) => <input key={field.id} {...register(`tasks.${index}.title`)} />)}</>
  }
  render(<Form />)
  act(() => append({}))
  act(() => append({ title: '', priority: 'medium' }))
  expect(read()).toEqual([{ title: '' }, { title: '', priority: 'medium' }])
})
