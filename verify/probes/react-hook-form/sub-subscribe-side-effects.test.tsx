import { useEffect } from 'react'
import { expect, test, vi } from 'vitest'
import { useForm } from 'react-hook-form'
import { render } from '@testing-library/react'
import { type } from './harness'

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
