import { expect, test, vi } from 'vitest'
import { useState } from 'react'
import { useController, useForm, type Control, type RegisterOptions } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { fireEvent, render } from '@testing-library/react'
import { z } from 'zod'
import { settle, type } from './harness'

type Values = { quantity: number | null }

const submit = async (options: RegisterOptions<Values, 'quantity'>, text?: string) => {
  const onValid = vi.fn()
  function Form() {
    const { register, handleSubmit } = useForm<Values>({ defaultValues: { quantity: null } })
    return <form onSubmit={handleSubmit(onValid)}><input type="number" step="any" {...register('quantity', options)} /></form>
  }
  const view = render(<Form />)
  // The user types 5 first, so that emptying the input is a real change.
  for (const value of text === undefined ? [] : ['5', text]) await type(view.container.querySelector('input')!, value)
  await settle(() => { fireEvent.submit(view.container.querySelector('form')!) })
  view.unmount()
  return onValid.mock.calls.length ? onValid.mock.calls[0][0].quantity : 'invalid'
}
const toNumberOrNull = (value: string | number | null) => (value === '' || value === null ? null : Number(value))

test('valueAsNumber gives NaN for an empty optional field; setValueAs gives null', async () => {
  expect(await submit({ valueAsNumber: true }, '')).toBeNaN()
  expect(await submit({ valueAsNumber: true }, '12.5')).toBe(12.5)
  expect(await submit({ setValueAs: toNumberOrNull }, '')).toBeNull()
  expect(await submit({ setValueAs: toNumberOrNull })).toBeNull()
  expect(await submit({ setValueAs: toNumberOrNull }, '12.5')).toBe(12.5)
})

test('a resolver receives the converted value: valueAsNumber fits z.number(), and a plain input does not', async () => {
  const submitWithSchema = async (options: RegisterOptions<{ quantity: number }, 'quantity'>) => {
    const onValid = vi.fn()
    function Form() {
      const { register, handleSubmit } = useForm<{ quantity: number }>({ defaultValues: { quantity: 1 }, resolver: zodResolver(z.object({ quantity: z.number().max(10) })) })
      return <form onSubmit={handleSubmit(onValid)}><input type="number" {...register('quantity', options)} /></form>
    }
    const view = render(<Form />)
    await type(view.container.querySelector('input')!, '5')
    await settle(() => { fireEvent.submit(view.container.querySelector('form')!) })
    view.unmount()
    return onValid.mock.calls[0]?.[0]
  }
  expect(await submitWithSchema({ valueAsNumber: true })).toEqual({ quantity: 5 })
  expect(await submitWithSchema({})).toBeUndefined()
})

test('required rejects an empty valueAsNumber field', async () => {
  expect(await submit({ valueAsNumber: true, required: true }, '')).toBe('invalid')
})

test('the controlled price keeps the typed text, stores the number, and reports text that is not a number', async () => {
  for (const [text, submitted] of [['12.5', 12.5], ['12.', 12], [' ', null], ['12,5', 'invalid']] as const) {
    const onValid = vi.fn()
    function PriceInput({ control }: { control: Control<{ price: number | null }> }) {
      const { field, fieldState } = useController({ name: 'price', control, rules: { validate: (value) => !Number.isNaN(value) || 'Enter a number' } })
      const [shown, setShown] = useState(String(field.value ?? ''))
      return (
        <>
          <input {...field} value={shown} onChange={(e) => { setShown(e.target.value); field.onChange(e.target.value.trim() === '' ? null : Number(e.target.value)) }} />
          {fieldState.error && <p role="alert">{fieldState.error.message}</p>}
        </>
      )
    }
    function Form() {
      const { control, handleSubmit } = useForm<{ price: number | null }>({ defaultValues: { price: 5 } })
      return <form onSubmit={handleSubmit(onValid)}><PriceInput control={control} /></form>
    }
    const view = render(<Form />)
    const input = view.container.querySelector('input')!
    await settle(() => { fireEvent.change(input, { target: { value: text } }) })
    expect(input.value).toBe(text)
    await settle(() => { fireEvent.submit(view.container.querySelector('form')!) })
    expect(onValid.mock.calls.length ? onValid.mock.calls[0][0].price : 'invalid').toBe(submitted)
    expect(view.container.querySelector('[role=alert]')?.textContent).toBe(submitted === 'invalid' ? 'Enter a number' : undefined)
    view.unmount()
  }
})
