import { expect, test } from 'vitest'
import { useFieldArray, useForm } from 'react-hook-form'
import { act, renderHook } from '@testing-library/react'
import './harness'

type Values = { items: { name: string }[] }
const setup = () =>
  renderHook(() => {
    const form = useForm<Values>({ defaultValues: { items: [{ name: 'a' }, { name: 'b' }, { name: 'c' }] } })
    return { form, array: useFieldArray({ control: form.control, name: 'items' }) }
  }).result
const names = (values: { name: string }[]) => values.map(({ name }) => name).join('')

test('remove then append in one handler keeps values and fields consistent', () => {
  const result = setup()
  act(() => { result.current.array.remove(0); result.current.array.append({ name: 'd' }) })
  expect(names(result.current.form.getValues('items'))).toBe('bcd')
  expect(names(result.current.array.fields)).toBe('bcd')
})

test('removing several rows one by one uses shifted indexes; one call with an array does not', () => {
  const loop = setup()
  act(() => { for (const index of [0, 1]) loop.current.array.remove(index) })
  expect(names(loop.current.array.fields)).toBe('b')
  const once = setup()
  act(() => once.current.array.remove([0, 1]))
  expect(names(once.current.array.fields)).toBe('c')
})

test('append accepts several rows', () => {
  const result = setup()
  act(() => result.current.array.append([{ name: 'd' }, { name: 'e' }]))
  expect(names(result.current.array.fields)).toBe('abcde')
})

test('update gives the row a new id, setValue on the row field keeps it', () => {
  const result = setup()
  const id = result.current.array.fields[1].id
  act(() => result.current.form.setValue('items.1.name', 'x'))
  expect(result.current.array.fields[1].id).toBe(id)
  act(() => result.current.array.update(1, { name: 'y' }))
  expect(result.current.array.fields[1].id).not.toBe(id)
})
