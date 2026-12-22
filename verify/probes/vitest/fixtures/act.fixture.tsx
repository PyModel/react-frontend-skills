import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
afterEach(cleanup)
function Counter() {
  const [count, setCount] = useState(0)
  return <button onClick={() => setCount(count + 1)}>Count: {count}</button>
}
it('no act warning from an unawaited click', async () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => {})
  render(<Counter />)
  userEvent.click(screen.getByRole('button'))
  await new Promise((resolve) => setTimeout(resolve, 100))
  expect(error.mock.calls.map(String)).toEqual([])
  expect(screen.getByText('Count: 1')).toBeDefined()
})
it('runAllTimers with an interval', () => {
  vi.useFakeTimers()
  setInterval(() => {}, 1_000)
  try {
    vi.runAllTimers()
  } finally {
    vi.useRealTimers()
  }
})
