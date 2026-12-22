import { expect, test } from 'vitest'
import { useForm, useWatch, type Control } from 'react-hook-form'
import { render } from '@testing-library/react'
import { type } from './harness'

type Values = { method: string; address: string }

const hostRenders = async (style: 'watch' | 'useWatch in form' | 'useWatch in child', field: keyof Values) => {
  let count = 0
  const Cost = ({ control }: { control: Control<Values> }) => <p>{useWatch({ control, name: 'method' })}</p>
  const useMethod = (form: ReturnType<typeof useForm<Values>>) => {
    if (style === 'watch') return form.watch('method')
    // eslint-disable-next-line react-hooks/rules-of-hooks
    if (style === 'useWatch in form') return useWatch({ control: form.control, name: 'method' })
    return undefined
  }
  function Form() {
    count++
    const form = useForm<Values>({ defaultValues: { method: '', address: '' } })
    const method = useMethod(form)
    return <><input {...form.register('method')} /><input {...form.register('address')} />{style === 'useWatch in child' ? <Cost control={form.control} /> : <p>{method}</p>}</>
  }
  const view = render(<Form />)
  const before = count
  await type(view.container.querySelector(`[name=${field}]`)!, 'x')
  const shown = view.container.querySelector('p')!.textContent
  view.unmount()
  return [count - before > 0, shown]
}

test('only a subscription in a child keeps the form component from rendering', async () => {
  expect(await hostRenders('watch', 'method')).toEqual([true, 'x'])
  expect(await hostRenders('useWatch in form', 'method')).toEqual([true, 'x'])
  expect(await hostRenders('useWatch in child', 'method')).toEqual([false, 'x'])
  expect(await hostRenders('watch', 'address')).toEqual([false, ''])
})
