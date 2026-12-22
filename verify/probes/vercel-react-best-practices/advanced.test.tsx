import { cleanup, render } from '@testing-library/react'
import { StrictMode, useEffect, useEffectEvent, useRef } from 'react'
import { afterEach, expect, test, vi } from 'vitest'

afterEach(cleanup)

test('advanced-effect-event-deps: an Effect Event in the dependency array re-runs the effect on every render', () => {
  const inDeps = vi.fn()
  const outOfDeps = vi.fn()
  function Room({ onConnected }: { onConnected: () => void }) {
    const handle = useEffectEvent(onConnected)
    useEffect(() => inDeps(), [handle])
    useEffect(() => outOfDeps(), [])
    return null
  }
  const callback = () => {}
  const view = render(<Room onConnected={callback} />)
  view.rerender(<Room onConnected={callback} />)
  view.rerender(<Room onConnected={callback} />)
  expect(inDeps).toHaveBeenCalledTimes(3)
  expect(outOfDeps).toHaveBeenCalledTimes(1)
})

const hooks = {
  direct(event: string, handler: (e: Event) => void) {
    useEffect(() => {
      window.addEventListener(event, handler)
      return () => window.removeEventListener(event, handler)
    }, [event, handler])
  },
  ref(event: string, handler: (e: Event) => void) {
    const handlerRef = useRef(handler)
    useEffect(() => {
      handlerRef.current = handler
    }, [handler])
    useEffect(() => {
      const listener = (e: Event) => handlerRef.current(e)
      window.addEventListener(event, listener)
      return () => window.removeEventListener(event, listener)
    }, [event])
  },
  effectEvent(event: string, handler: (e: Event) => void) {
    const onEvent = useEffectEvent(handler)
    useEffect(() => {
      window.addEventListener(event, onEvent)
      return () => window.removeEventListener(event, onEvent)
    }, [event])
  },
}

test.each([['direct', 3], ['ref', 1], ['effectEvent', 1]] as const)(
  'advanced-event-handler-refs: %s subscribes %i time(s) over three renders and runs the latest handler',
  (name, subscriptions) => {
    const add = vi.spyOn(window, 'addEventListener')
    const seen: number[] = []
    const Probe = ({ n }: { n: number }) => {
      hooks[name]('probe-event', () => seen.push(n))
      return null
    }
    const view = render(<Probe n={1} />)
    view.rerender(<Probe n={2} />)
    view.rerender(<Probe n={3} />)
    window.dispatchEvent(new Event('probe-event'))
    expect(seen).toEqual([3])
    expect(add.mock.calls.filter(([type]) => type === 'probe-event')).toHaveLength(subscriptions)
    add.mockRestore()
  },
)

test('advanced-init-once: Strict Mode runs a mount effect twice; the module guard runs it once', () => {
  const plain = vi.fn()
  const guarded = vi.fn()
  let didInit = false
  function App() {
    useEffect(() => plain(), [])
    useEffect(() => {
      if (didInit) return
      didInit = true
      guarded()
    }, [])
    return null
  }
  render(<StrictMode><App /></StrictMode>)
  expect(plain).toHaveBeenCalledTimes(2)
  expect(guarded).toHaveBeenCalledTimes(1)
})

test('advanced-use-latest: a new callback restarts the debounce only when it is a dependency', () => {
  vi.useFakeTimers()
  const calls = { deps: 0, event: 0 }
  function Deps({ onSearch }: { onSearch: () => void }) {
    useEffect(() => {
      const timeout = setTimeout(onSearch, 300)
      return () => clearTimeout(timeout)
    }, [onSearch])
    return null
  }
  function WithEvent({ onSearch }: { onSearch: () => void }) {
    const onSearchEvent = useEffectEvent(onSearch)
    useEffect(() => {
      const timeout = setTimeout(() => onSearchEvent(), 300)
      return () => clearTimeout(timeout)
    }, [])
    return null
  }
  const App = () => <><Deps onSearch={() => calls.deps++} /><WithEvent onSearch={() => calls.event++} /></>
  const view = render(<App />)
  vi.advanceTimersByTime(200)
  view.rerender(<App />)
  vi.advanceTimersByTime(200)
  expect(calls).toEqual({ deps: 0, event: 1 })
  vi.useRealTimers()
})
