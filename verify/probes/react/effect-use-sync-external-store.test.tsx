import { act, render } from '@testing-library/react'
import { useSyncExternalStore } from 'react'
import { expect, test, vi } from 'vitest'

test('an inline subscribe function resubscribes on every render, a module function does not', () => {
  let inline = 0
  let stable = 0
  const subscribe = () => {
    stable++
    return () => {}
  }
  function Probe(_: { tick: number }) {
    useSyncExternalStore(() => (inline++, () => {}), () => 1, () => 1)
    useSyncExternalStore(subscribe, () => 1, () => 1)
    return null
  }
  const view = render(<Probe tick={0} />)
  view.rerender(<Probe tick={1} />)
  view.rerender(<Probe tick={2} />)
  expect({ inline, stable }).toEqual({ inline: 3, stable: 1 })
})

test('the store value updates on the browser event', () => {
  let online = true
  const Status = () => (
    <p>{String(useSyncExternalStore((cb) => (addEventListener('online', cb), () => removeEventListener('online', cb)), () => online))}</p>
  )
  const view = render(<Status />)
  act(() => {
    online = false
    dispatchEvent(new Event('online'))
  })
  expect(view.container.textContent).toBe('false')
})

test('a getSnapshot that returns a fresh object on every call loops until React stops it', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  const Broken = () => <p>{Object.keys(useSyncExternalStore(() => () => {}, () => ({}))).length}</p>
  expect(() => render(<Broken />)).toThrow('Maximum update depth exceeded')
  vi.restoreAllMocks()
})
