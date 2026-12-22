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

test('compute with a name ignores other fields and changes that give the same result', async () => {
  type Cart = { note: string; items: { price: number; quantity: number }[] }
  let count = 0
  function CartTotal({ control }: { control: Control<Cart> }) {
    count++
    return <p>{useWatch({ control, name: 'items', compute: (items) => items.reduce((sum, item) => sum + item.price * item.quantity, 0) })}</p>
  }
  function Form() {
    const { control, register } = useForm<Cart>({ defaultValues: { note: '', items: [{ price: 2, quantity: 3 }] } })
    return <><input {...register('note')} /><input {...register('items.0.price', { valueAsNumber: true })} /><CartTotal control={control} /></>
  }
  const view = render(<Form />)
  const [note, price] = view.container.querySelectorAll('input')
  const before = count
  await type(note, 'x')
  await type(price, '2.0')
  expect(count).toBe(before)
  await type(price, '4')
  expect(view.container.querySelector('p')!.textContent).toBe('12')
})
