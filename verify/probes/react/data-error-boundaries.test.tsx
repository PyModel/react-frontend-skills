import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { Suspense, use } from 'react'
import { ErrorBoundary } from 'react-error-boundary'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

beforeEach(() => void vi.spyOn(console, 'error').mockImplementation(() => {}))
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})
const Broken = (): never => {
  throw new Error('boom')
}

test('an uncaught render error removes the whole tree; a boundary isolates it', () => {
  const container = document.createElement('div')
  expect(() => render(<><p>orders</p><Broken /></>, { container })).toThrow('boom')
  expect(container.textContent).toBe('')

  const view = render(<><p>orders</p><ErrorBoundary fallback={<p>failed</p>}><Broken /></ErrorBoundary></>)
  expect(view.container.textContent).toBe('ordersfailed')
})

test('a retry reads the same rejected promise unless onReset clears it from the cache', async () => {
  let cached: Promise<string> | undefined
  let calls = 0
  const load = () => (cached ??= ++calls === 1 ? Promise.reject(new Error('down')) : Promise.resolve('data'))
  const Content = () => <p>{use(load())}</p>
  const show = (onReset: () => void) =>
    act(async () =>
      void render(
        <ErrorBoundary onReset={onReset} fallbackRender={({ resetErrorBoundary }) => <button onClick={resetErrorBoundary}>retry</button>}>
          <Suspense fallback="loading"><Content /></Suspense>
        </ErrorBoundary>
      )
    )
  const retry = () => act(async () => void fireEvent.click(screen.getByText('retry')))
  await show(() => {})
  await retry()
  expect(screen.getByText('retry')).toBeTruthy()
  cleanup()
  await show(() => (cached = undefined))
  await retry()
  expect(screen.getByText('data')).toBeTruthy()
})
