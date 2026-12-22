import { useEffect } from 'react'
import { expect, test, vi } from 'vitest'
import { useForm } from 'react-hook-form'
import { render } from '@testing-library/react'
import { settle, type } from './harness'

test('async defaultValues run once: a new prop does not load again, a new key does', async () => {
  const load = vi.fn(async (id: string) => ({ name: 'user ' + id }))
  function Form({ id }: { id: string }) {
    const { register, formState: { isLoading } } = useForm({ defaultValues: () => load(id) })
    return isLoading ? <p>loading</p> : <input {...register('name')} />
  }
  const view = render(<Form id="1" />)
  expect(view.container.textContent).toBe('loading')
  await settle()
  expect(view.container.querySelector('input')!.value).toBe('user 1')
  view.rerender(<Form id="2" />)
  await settle()
  expect(load).toHaveBeenCalledTimes(1)
  view.rerender(<Form key="2" id="2" />)
  await settle()
  expect(view.container.querySelector('input')!.value).toBe('user 2')
})

test('when the function fails after its own catch, the form loads; isLoading depends on the promise resolving', async () => {
  let pending = true
  const rejected = vi.fn()
  process.once('unhandledRejection', rejected)
  function Form() {
    const { formState: { isLoading } } = useForm({ defaultValues: async (): Promise<{ name: string }> => { throw new Error('down') } })
    pending = isLoading
    return null
  }
  render(<Form />)
  await settle()
  await settle()
  expect(pending).toBe(true)
  expect(rejected).toHaveBeenCalledTimes(1)
})

test('values updates the form when the data changes, and keepDirtyValues keeps what the user typed', async () => {
  function Form({ user }: { user?: { name: string; city: string } }) {
    const { register } = useForm({ defaultValues: { name: '', city: '' }, values: user, resetOptions: { keepDirtyValues: true } })
    return <><input {...register('name')} /><input {...register('city')} /></>
  }
  const view = render(<Form />)
  const inputs = view.container.querySelectorAll('input')
  await settle(() => view.rerender(<Form user={{ name: 'Ada', city: 'Rome' }} />))
  expect([inputs[0].value, inputs[1].value]).toEqual(['Ada', 'Rome'])
  await type(inputs[0], 'Grace')
  await settle(() => view.rerender(<Form user={{ name: 'Ada', city: 'Oslo' }} />))
  expect([inputs[0].value, inputs[1].value]).toEqual(['Grace', 'Oslo'])
})

test('a fetch in an effect overwrites what the user typed, and isLoading is never true', async () => {
  const loading: boolean[] = []
  let respond: (user: { name: string }) => void = () => {}
  function Form() {
    const { register, reset, formState: { isLoading } } = useForm({ defaultValues: { name: '' } })
    loading.push(isLoading)
    useEffect(() => { void new Promise<{ name: string }>((resolve) => { respond = resolve }).then((user) => reset(user)) }, [reset])
    return <input {...register('name')} />
  }
  const view = render(<Form />)
  await type(view.container.querySelector('input')!, 'typed')
  await settle(() => respond({ name: 'server' }))
  expect(view.container.querySelector('input')!.value).toBe('server')
  expect(loading).not.toContain(true)
})
