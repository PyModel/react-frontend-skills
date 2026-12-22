import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { createContext, memo, type ReactNode, type RefObject, use, useMemo, useRef, useState } from 'react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

interface Value {
  state: { input: string }
  actions: { update: (next: (s: { input: string }) => { input: string }) => void; submit: () => void }
  meta: { inputRef: RefObject<HTMLInputElement | null> }
}
const Context = createContext<Value | null>(null)
function useComposer() {
  const value = use(Context)
  if (!value) throw new Error('Composer parts must be inside a composer provider')
  return value
}
function Input() {
  const { state, actions, meta } = useComposer()
  return <input ref={meta.inputRef} value={state.input} onChange={(e) => actions.update((s) => ({ ...s, input: e.target.value }))} />
}
const Preview = () => <p>{useComposer().state.input}</p>
const Submit = () => <button onClick={useComposer().actions.submit}>send</button>

function LocalProvider({ children, submit }: { children: ReactNode; submit: () => void }) {
  const [state, setState] = useState({ input: '' })
  const inputRef = useRef(null)
  return <Context value={{ state, actions: { update: setState, submit }, meta: { inputRef } }}>{children}</Context>
}
function FixedProvider({ children, submit }: { children: ReactNode; submit: () => void }) {
  const inputRef = useRef(null)
  return <Context value={{ state: { input: 'synced' }, actions: { update() {}, submit }, meta: { inputRef } }}>{children}</Context>
}

beforeEach(() => void vi.spyOn(console, 'error').mockImplementation(() => {}))
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

test('siblings outside the form read and submit the state of the provider', () => {
  const submit = vi.fn()
  render(<LocalProvider submit={submit}><form><Input /></form><Preview /><Submit /></LocalProvider>)
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'hello' } })
  expect(screen.getByText('hello')).toBeTruthy()
  fireEvent.click(screen.getByRole('button'))
  expect(submit).toHaveBeenCalledOnce()
})

test('the same parts work with another provider', () => {
  render(<FixedProvider submit={() => {}}><Input /><Preview /></FixedProvider>)
  expect(screen.getByText('synced')).toBeTruthy()
})

test('without a provider, reading the raw context fails on null; the hook names the cause', () => {
  const Raw = () => <p>{(use(Context) as Value).state.input}</p>
  expect(() => render(<Raw />)).toThrow(/null/)
  expect(() => render(<Preview />)).toThrow('Composer parts must be inside a composer provider')
})

test('an inline value re-renders consumers with each provider render, a memoized value does not; a state change re-renders both', () => {
  const inline = vi.fn()
  const stable = vi.fn()
  const Reader = memo(({ onRender }: { onRender: () => void }) => {
    onRender()
    return <button onClick={useComposer().actions.submit}>send</button>
  })
  const submit = () => {}
  let type = (_text: string) => {}
  function Inline({ children }: { children: ReactNode }) {
    const [state, setState] = useState({ input: '' })
    const inputRef = useRef(null)
    return <Context value={{ state, actions: { update: setState, submit }, meta: { inputRef } }}>{children}</Context>
  }
  function Stable({ children }: { children: ReactNode }) {
    const [state, setState] = useState({ input: '' })
    const inputRef = useRef(null)
    type = (input) => setState({ input })
    const value = useMemo(() => ({ state, actions: { update: setState, submit }, meta: { inputRef } }), [state, submit])
    return <Context value={value}>{children}</Context>
  }
  const app = () => <><Inline><Reader onRender={inline} /></Inline><Stable><Reader onRender={stable} /></Stable></>
  const view = render(app())
  view.rerender(app())
  view.rerender(app())
  expect([inline.mock.calls.length, stable.mock.calls.length]).toEqual([3, 1])
  act(() => type('hello'))
  expect(stable).toHaveBeenCalledTimes(2)
})

test('a provider without meta crashes an input that reads meta.inputRef', () => {
  const value = { state: { input: '' }, actions: { update() {}, submit() {} } } as unknown as Value
  expect(() => render(<Context value={value}><Input /></Context>)).toThrow(/inputRef/)
})
