import { expect, test } from 'vitest'
import { useForm, useWatch, type Control } from 'react-hook-form'
import { render } from '@testing-library/react'
import { type } from './harness'

type Values = { method: string }

const siblingRenders = async (deep: boolean) => {
  let count = 0
  const Shipping = () => { count++; return null }
  const Payment = ({ control }: { control: Control<Values> }) => <p>{useWatch({ control, name: 'method' })}</p>
  function Shallow() {
    const { control, register } = useForm<Values>({ defaultValues: { method: '' } })
    const method = useWatch({ control, name: 'method' })
    return <><input {...register('method')} /><Shipping /><p>{method}</p></>
  }
  function Deep() {
    const { control, register } = useForm<Values>({ defaultValues: { method: '' } })
    return <><input {...register('method')} /><Shipping /><Payment control={control} /></>
  }
  const view = render(deep ? <Deep /> : <Shallow />)
  const before = count
  await type(view.container.querySelector('input')!, 'card')
  expect(view.container.querySelector('p')!.textContent).toBe('card')
  view.unmount()
  return count - before
}

test('a subscription in the parent re-renders unrelated siblings; in the leaf it does not', async () => {
  expect(await siblingRenders(false)).toBeGreaterThan(0)
  expect(await siblingRenders(true)).toBe(0)
})
