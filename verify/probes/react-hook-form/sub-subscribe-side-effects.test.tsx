import { useEffect } from 'react'
import { expect, test, vi } from 'vitest'
import { useForm } from 'react-hook-form'
import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { type, wait } from './harness'

type Values = { title: string; body: string }

const run = async (mode: 'watch' | 'subscribe' | 'subscribe title') => {
  let renders = 0
  const save = vi.fn()
  function Form() {
    renders++
    const { register, watch, subscribe } = useForm<Values>({ defaultValues: { title: '', body: '' } })
    const values = mode === 'watch' ? watch() : undefined
    useEffect(() => { if (values) save(values) }, [values])
    useEffect(() => {
      if (mode === 'watch') return
      return subscribe({ name: mode === 'subscribe title' ? 'title' : undefined, formState: { values: true }, callback: (state) => save(state.values) })
    }, [subscribe])
    return <><input {...register('title')} /><input {...register('body')} /></>
  }
  const view = render(<Form />)
  const before = renders
  save.mockClear()
  const [title, body] = view.container.querySelectorAll('input')
  await type(title, 'a')
  await type(title, 'ab')
  await type(body, 'x')
  view.unmount()
  return { renders: renders - before, saves: save.mock.calls.length, last: save.mock.calls.at(-1)?.[0] }
}

test('subscribe delivers the values without a render; watch renders the form each time', async () => {
  const watched = await run('watch')
  expect(watched.renders).toBeGreaterThanOrEqual(3)
  expect(await run('subscribe')).toMatchObject({ renders: 0, last: { title: 'ab', body: 'x' } })
  expect(await run('subscribe title')).toMatchObject({ renders: 0, saves: 2, last: { title: 'ab' } })
})

test('an effect on watch() saves on every keystroke', async () => {
  expect((await run('watch')).saves).toBeGreaterThanOrEqual(3)
})

test('a debounced save still runs after unmount when the cleanup only unsubscribes', async () => {
  for (const clear of [false, true]) {
    const save = vi.fn()
    function Form() {
      const { register, subscribe } = useForm<Values>({ defaultValues: { title: '', body: '' } })
      useEffect(() => {
        let timer: ReturnType<typeof setTimeout>
        const unsubscribe = subscribe({
          formState: { values: true },
          callback: ({ values }) => {
            clearTimeout(timer)
            timer = setTimeout(() => save(values), 300)
          },
        })
        return clear ? () => { clearTimeout(timer); unsubscribe() } : unsubscribe
      }, [subscribe])
      return <input {...register('title')} />
    }
    const view = render(<Form />)
    await type(view.container.querySelector('input')!, 'a')
    await type(view.container.querySelector('input')!, 'ab')
    view.unmount()
    expect(save).not.toHaveBeenCalled()
    await wait(400)
    expect(save.mock.calls).toEqual(clear ? [] : [[{ title: 'ab', body: '' }]])
  }
})

test('Enter in the only text input submits a form without a button: without handleSubmit the browser reloads the page', async () => {
  const user = userEvent.setup()
  for (const handled of [true, false]) {
    let prevented: boolean | undefined
    const listener = (event: Event) => { prevented = event.defaultPrevented; event.preventDefault() }
    window.addEventListener('submit', listener)
    function Form() {
      const { register, handleSubmit } = useForm<Values>({ defaultValues: { title: '', body: '' } })
      return <form onSubmit={handled ? handleSubmit(() => {}) : undefined}><input {...register('title')} /><textarea {...register('body')} /></form>
    }
    const view = render(<Form />)
    await user.type(view.container.querySelector('input')!, 'a{Enter}')
    window.removeEventListener('submit', listener)
    view.unmount()
    expect(prevented).toBe(handled)
  }
})
