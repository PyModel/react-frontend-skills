import { expect, test } from 'vitest'
import { useForm } from 'react-hook-form'
import { fireEvent, render } from '@testing-library/react'
import { settle, type } from './harness'

const run = async (method: 'watch' | 'getValues') => {
  let renders = 0
  const seen: string[] = []
  function Form() {
    renders++
    const form = useForm({ defaultValues: { email: '' } })
    return <><input {...form.register('email')} /><button onClick={() => { seen.push(method === 'watch' ? form.watch('email') : form.getValues('email')) }}>track</button></>
  }
  const view = render(<Form />)
  const input = view.container.querySelector('input')!
  await type(input, 'a')
  const beforeClick = renders
  await settle(() => { fireEvent.click(view.container.querySelector('button')!) })
  await type(input, 'ab')
  await type(input, 'abc')
  view.unmount()
  return [seen, renders - beforeClick]
}

test('watch in a handler returns the value but subscribes the form from then on; getValues does not', async () => {
  expect(await run('getValues')).toEqual([['a'], 0])
  const [seen, renders] = await run('watch')
  expect(seen).toEqual(['a'])
  expect(renders).toBeGreaterThan(0)
})
