import { act, cleanup, render } from '@testing-library/react'
import { createContext, startTransition, Suspense, use, useState } from 'react'
import { afterEach, expect, test, vi } from 'vitest'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

test('use() reads context conditionally', () => {
  const Theme = createContext('dark')
  const Button = ({ show }: { show: boolean }) => <p>{show ? use(Theme) : 'none'}</p>
  const view = render(<Button show={false} />)
  view.rerender(<Button show />)
  expect(view.container.textContent).toBe('dark')
})

test('a promise created during render triggers the uncached-promise error', async () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => {})
  let creations = 0
  const Fresh = () => (++creations > 20 ? 'stopped' : use(Promise.resolve('x')))
  await act(async () => void render(<Suspense fallback="loading"><Fresh /></Suspense>))
  expect(creations).toBeGreaterThan(1)
  expect(error.mock.calls.flat().join(' ')).toContain('suspended by an uncached promise')
})

test('skipping use() because the promise has settled logs the 19.3 warning', async () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => {})
  let resolve!: (value: string) => void
  let settled: string | undefined
  const promise = new Promise<string>((r) => (resolve = r))
  const Reader = () => settled ?? use(promise)
  let show!: () => void
  function App() {
    const [on, setOn] = useState(false)
    show = () => setOn(true)
    return <Suspense fallback="loading">{on ? <Reader /> : 'initial'}</Suspense>
  }
  const view = render(<App />)
  await act(async () => startTransition(() => show()))
  await act(async () => {
    settled = 'done'
    resolve('done')
  })
  expect(view.container.textContent).toBe('done')
  expect(error.mock.calls.flat().join(' ')).toContain('did not call use() when it finished')
})
