import { expect, test } from 'vitest'
import { useForm } from 'react-hook-form'
import { act, render } from '@testing-library/react'
import './harness'

const run = async (shouldTouch: boolean, names?: 'first') => {
  let form: ReturnType<typeof useForm<{ first: string; last: string }>>
  function Form() {
    form = useForm<{ first: string; last: string }>({ defaultValues: { first: '', last: 'x' } })
    const { errors, touchedFields } = form.formState
    return <><input {...form.register('first', { required: true })} /><input {...form.register('last')} /><p>{String(!!errors.first)} {Object.keys(touchedFields).join()}</p></>
  }
  const view = render(<Form />)
  let valid: boolean | undefined
  await act(async () => { valid = await form.trigger(names, { shouldTouch }) })
  const text = view.container.querySelector('p')!.textContent
  view.unmount()
  return [valid, text]
}

test('trigger validates without touching; shouldTouch marks the fields, all of them without a name', async () => {
  expect(await run(false, 'first')).toEqual([false, 'true '])
  expect(await run(true, 'first')).toEqual([false, 'true first'])
  expect(await run(true)).toEqual([false, 'true first,last'])
})

test('shouldFocus moves the focus to the first invalid field', async () => {
  for (const shouldFocus of [true, false]) {
    let form: ReturnType<typeof useForm<{ first: string; last: string }>>
    function Form() {
      form = useForm<{ first: string; last: string }>({ defaultValues: { first: 'x', last: '' } })
      return <><input {...form.register('first', { required: true })} /><input {...form.register('last', { required: true })} /></>
    }
    const view = render(<Form />)
    await act(async () => { await form.trigger(['first', 'last'], { shouldTouch: true, shouldFocus }) })
    expect(document.activeElement?.getAttribute('name') ?? null).toBe(shouldFocus ? 'last' : null)
    view.unmount()
  }
})
