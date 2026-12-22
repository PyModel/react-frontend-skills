import { render } from '@testing-library/react'
import { ErrorBoundary } from 'react-error-boundary'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

beforeEach(() => void vi.spyOn(console, 'error').mockImplementation(() => {}))
afterEach(() => vi.restoreAllMocks())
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
