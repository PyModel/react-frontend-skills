import { expect, test } from 'vitest'
import { useForm, useWatch, type Control } from 'react-hook-form'
import { render } from '@testing-library/react'
import { type } from './harness'

type Values = { customer: string; quantity: string; price: string }

const renders = async (scope: 'all' | 'names' | 'compute', field: keyof Values, value: string) => {
  let count = 0
  function Total({ control }: { control: Control<Values> }) {
    count++
    const read = {
      all: () => { const values = useWatch({ control }); return Number(values.quantity) * Number(values.price) },
      names: () => { const [quantity, price] = useWatch({ control, name: ['quantity', 'price'] }); return Number(quantity) * Number(price) },
      compute: () => useWatch({ control, compute: (values: Values) => Number(values.quantity) * Number(values.price) }),
    }[scope]
    return <p>{read()}</p>
  }
  function Form() {
    const { control, register } = useForm<Values>({ defaultValues: { customer: '', quantity: '2', price: '3' } })
    return <><input {...register('customer')} /><input {...register('quantity')} /><input {...register('price')} /><Total control={control} /></>
  }
  const view = render(<Form />)
  const before = count
  await type(view.container.querySelector(`[name=${field}]`)!, value)
  const text = view.container.querySelector('p')!.textContent
  view.unmount()
  return [count - before > 0, text]
}

test('without names every field re-renders the total; with names or compute only relevant changes do', async () => {
  expect(await renders('all', 'customer', 'Ada')).toEqual([true, '6'])
  expect(await renders('names', 'customer', 'Ada')).toEqual([false, '6'])
  expect(await renders('compute', 'customer', 'Ada')).toEqual([false, '6'])
  expect(await renders('names', 'quantity', '4')).toEqual([true, '12'])
  expect(await renders('compute', 'quantity', '4')).toEqual([true, '12'])
  expect(await renders('compute', 'quantity', '2.0')).toEqual([false, '6'])
})
