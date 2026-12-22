import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { memo, startTransition, useDeferredValue, useLayoutEffect, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { SearchParamsContext } from 'next/dist/shared/lib/hooks-client-context.shared-runtime'
import { useSearchParams } from 'next/navigation'
import { afterEach, expect, test, vi } from 'vitest'
import { rows, rowsWithoutBreak, slowRowWork } from '../react/input-delay'

afterEach(cleanup)

test('rerender-memo-with-default-value: memo() still skips the component when the prop is omitted', () => {
  const renders = vi.fn()
  const Avatar = memo(function Avatar({ onClick = () => {} }: { onClick?: () => void }) {
    renders()
    return <b onClick={onClick} />
  })
  const view = render(<Avatar />)
  view.rerender(<Avatar />)
  view.rerender(<Avatar />)
  expect(renders).toHaveBeenCalledTimes(1)
})

test('rerender-memo-with-default-value: the inline default breaks a memoized child and an effect inside the component', () => {
  const NOOP = () => {}
  const count = { inlineChild: 0, inlineEffect: 0, constChild: 0, constEffect: 0 }
  const Child = memo(({ name }: { name: 'inlineChild' | 'constChild'; onClick: () => void }) => {
    count[name]++
    return null
  })
  function Inline({ onClick = () => {} }: { onClick?: () => void }) {
    const [n, setN] = useState(0)
    useEffect(() => void count.inlineEffect++, [onClick])
    return <button onClick={() => setN(n + 1)}>inline<Child name="inlineChild" onClick={onClick} /></button>
  }
  function Constant({ onClick = NOOP }: { onClick?: () => void }) {
    const [n, setN] = useState(0)
    useEffect(() => void count.constEffect++, [onClick])
    return <button onClick={() => setN(n + 1)}>const<Child name="constChild" onClick={onClick} /></button>
  }
  render(<><Inline /><Constant /></>)
  fireEvent.click(screen.getByText('inline'))
  fireEvent.click(screen.getByText('const'))
  expect(count).toEqual({ inlineChild: 2, inlineEffect: 2, constChild: 1, constEffect: 1 })
})

test('rerender-dependencies: a primitive dependency ignores other changes of the object', () => {
  const byObject = vi.fn()
  const byId = vi.fn()
  function Probe({ user }: { user: { id: number; name: string } }) {
    useEffect(() => void byObject(user.id), [user])
    useEffect(() => void byId(user.id), [user.id])
    return null
  }
  const view = render(<Probe user={{ id: 1, name: 'a' }} />)
  view.rerender(<Probe user={{ id: 1, name: 'b' }} />)
  view.rerender(<Probe user={{ id: 2, name: 'b' }} />)
  expect(byObject).toHaveBeenCalledTimes(3)
  expect(byId).toHaveBeenCalledTimes(2)
})

test('rerender-derived-state: a boolean snapshot renders only when the boolean changes', () => {
  let width = 1000
  const listeners = new Set<() => void>()
  const subscribe = (l: () => void) => (listeners.add(l), () => void listeners.delete(l))
  const renders = { width: 0, isMobile: 0 }
  const Width = () => (renders.width++, <i>{useSyncExternalStore(subscribe, () => width)}</i>)
  const IsMobile = () => (renders.isMobile++, <i>{String(useSyncExternalStore(subscribe, () => width < 768))}</i>)
  render(<><Width /><IsMobile /></>)
  for (const next of [900, 800, 700, 600]) act(() => { width = next; listeners.forEach((l) => l()) })
  expect(renders).toEqual({ width: 5, isMobile: 2 })
})

test('rerender-functional-setstate: a callback without its state dependency loses items, an updater does not', () => {
  const seen: Record<string, string[]> = {}
  function List({ name, updater }: { name: string; updater: boolean }) {
    const [items, setItems] = useState(['a', 'b', 'c'])
    const first = useRef<(id: string) => void>(null)
    first.current ??= (id) => (updater ? setItems((curr) => curr.filter((i) => i !== id)) : setItems(items.filter((i) => i !== id)))
    seen[name] = items
    return <><button onClick={() => first.current!('a')}>{name} a</button><button onClick={() => first.current!('b')}>{name} b</button></>
  }
  render(<><List name="stale" updater={false} /><List name="updater" updater /></>)
  for (const label of ['stale a', 'stale b', 'updater a', 'updater b']) fireEvent.click(screen.getByText(label))
  expect(seen).toEqual({ stale: ['a', 'c'], updater: ['c'] })
})

test('rerender-lazy-state-init: the initializer ignores a later prop change, useMemo follows it', () => {
  const Index = ({ items }: { items: string[] }) => {
    const [state] = useState(() => items.length)
    return <p>{state} {useMemo(() => items.length, [items])}</p>
  }
  const view = render(<Index items={['a']} />)
  view.rerender(<Index items={['a', 'b']} />)
  expect(view.container.textContent).toBe('1 2')
})

test('rerender-memo: an early return in the parent skips the work of the extracted component', () => {
  const compute = vi.fn(() => 'id')
  const Eager = ({ loading }: { loading: boolean }) => {
    const id = useMemo(() => compute(), [])
    return loading ? null : <b>{id}</b>
  }
  const Avatar = memo(() => <b>{useMemo(() => compute(), [])}</b>)
  const Extracted = ({ loading }: { loading: boolean }) => (loading ? null : <Avatar />)
  render(<Extracted loading />)
  expect(compute).not.toHaveBeenCalled()
  render(<Eager loading />)
  expect(compute).toHaveBeenCalledTimes(1)
})

test('rerender-move-effect-to-event: a theme change repeats the request that an effect sends', () => {
  const post = vi.fn()
  function Form({ theme }: { theme: string }) {
    const [submitted, setSubmitted] = useState(false)
    useEffect(() => {
      if (submitted) post('effect', theme)
    }, [submitted, theme])
    return <button onClick={() => { setSubmitted(true); post('handler', theme) }}>send</button>
  }
  const view = render(<Form theme="light" />)
  fireEvent.click(screen.getByText('send'))
  view.rerender(<Form theme="dark" />)
  expect(post.mock.calls.filter(([from]) => from === 'effect')).toHaveLength(2)
  expect(post.mock.calls.filter(([from]) => from === 'handler')).toHaveLength(1)
})

test('rerender-move-effect-to-event: a handler that does not await reports success for a failed request', async () => {
  const toast = vi.fn()
  const post = async () => { throw new Error('500') }
  function Form({ awaits }: { awaits: boolean }) {
    async function handleSubmit() {
      try {
        const request = post()
        if (awaits) await request
        else request.catch(() => {})
        toast('Registered')
      } catch {
        toast('Registration failed')
      }
    }
    return <button onClick={handleSubmit}>{String(awaits)}</button>
  }
  render(<><Form awaits={false} /><Form awaits /></>)
  await act(async () => void fireEvent.click(screen.getByText('false')))
  await act(async () => void fireEvent.click(screen.getByText('true')))
  expect(toast.mock.calls.flat()).toEqual(['Registered', 'Registration failed'])
})

test('rerender-no-inline-components: an inline component remounts and loses focus, state and DOM', () => {
  const Outside = () => <input aria-label="outside" />
  function Parent({ n }: { n: number }) {
    const Inside = () => <input aria-label="inside" />
    return <div data-n={n}><Inside /><Outside /></div>
  }
  const view = render(<Parent n={1} />)
  const [inside, outside] = ['inside', 'outside'].map((name) => screen.getByLabelText(name))
  inside.focus()
  view.rerender(<Parent n={2} />)
  expect(screen.getByLabelText('inside')).not.toBe(inside)
  expect(document.activeElement).toBe(document.body)
  expect(screen.getByLabelText('outside')).toBe(outside)
})

test('rerender-split-combined-hooks: a new sort order repeats the filter only in the combined hook', () => {
  const combined = vi.fn()
  const split = vi.fn()
  function Probe({ order }: { order: string }) {
    useMemo(() => { combined(); return order }, [order])
    const filtered = useMemo(() => { split(); return ['a'] }, [])
    useMemo(() => [...filtered, order], [filtered, order])
    return null
  }
  const view = render(<Probe order="asc" />)
  view.rerender(<Probe order="desc" />)
  expect(combined).toHaveBeenCalledTimes(2)
  expect(split).toHaveBeenCalledTimes(1)
})

test('rerender-use-deferred-value: the urgent render skips the calculation, and skips the list only with memo', () => {
  const calls = { filter: 0, plain: 0, memo: 0 }
  const Plain = ({ rows }: { rows: string[] }) => (calls.plain++, <i>{rows.join()}</i>)
  const Memo = memo(({ rows }: { rows: string[] }) => (calls.memo++, <i>{rows.join()}</i>))
  function Search() {
    const [query, setQuery] = useState('')
    const deferred = useDeferredValue(query)
    const rows = useMemo(() => (calls.filter++, [deferred]), [deferred])
    return <><input value={query} onChange={(e) => setQuery(e.target.value)} /><Plain rows={rows} /><Memo rows={rows} /></>
  }
  render(<Search />)
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'x' } })
  expect(calls).toEqual({ filter: 2, plain: 3, memo: 2 })
})

test('rerender-use-ref-transient-values: state renders for each move, a ref does not', () => {
  const renders = { state: 0, ref: 0 }
  function Tracker({ kind }: { kind: 'state' | 'ref' }) {
    renders[kind]++
    const [, setX] = useState(0)
    const dot = useRef<HTMLDivElement>(null)
    useEffect(() => {
      const onMove = (e: MouseEvent) => {
        if (kind === 'state') setX(e.clientX)
        else dot.current!.style.transform = `translateX(${e.clientX}px)`
      }
      window.addEventListener('mousemove', onMove)
      return () => window.removeEventListener('mousemove', onMove)
    }, [kind])
    return <div ref={dot} data-testid={kind} />
  }
  render(<><Tracker kind="state" /><Tracker kind="ref" /></>)
  for (const clientX of [1, 2, 3]) fireEvent.mouseMove(window, { clientX })
  expect(renders).toEqual({ state: 4, ref: 1 })
  expect(screen.getByTestId('ref').style.transform).toBe('translateX(3px)')
})

test('rerender-defer-reads: useSearchParams renders for every parameter change, a read in the handler does not', () => {
  const renders = { hook: 0, handler: 0 }
  const shared: (string | null)[] = []
  const Hook = memo(() => {
    renders.hook++
    const params = useSearchParams()
    return <button onClick={() => shared.push(params.get('ref'))}>hook</button>
  })
  const Handler = memo(() => {
    renders.handler++
    return <button onClick={() => shared.push(new URLSearchParams(window.location.search).get('ref'))}>handler</button>
  })
  const App = ({ search }: { search: string }) => (
    <SearchParamsContext value={new URLSearchParams(search)}><Hook /><Handler /></SearchParamsContext>
  )
  const view = render(<App search="?ref=a" />)
  window.history.replaceState(null, '', '?ref=a&page=2')
  view.rerender(<App search="?ref=a&page=2" />)
  fireEvent.click(screen.getByText('hook'))
  fireEvent.click(screen.getByText('handler'))
  expect(renders).toEqual({ hook: 2, handler: 1 })
  expect(shared).toEqual(['a', 'a'])
})

test('rerender-transitions: the urgent update commits first, the transition in a later commit', () => {
  const commits: string[] = []
  function App() {
    const [urgent, setUrgent] = useState(0)
    const [slow, setSlow] = useState(0)
    useLayoutEffect(() => void commits.push(`${urgent}-${slow}`))
    return <button onClick={() => { startTransition(() => setSlow(1)); setUrgent(1) }}>go</button>
  }
  render(<App />)
  fireEvent.click(screen.getByText('go'))
  expect(commits).toEqual(['0-0', '1-0', '1-1'])
})

const SlowRow = ({ row }: { row: string }) => (slowRowWork(), <li>{row}</li>)
const Timeline = ({ version }: { version: string }) => <ul data-query={version}>{rows.map((row) => <SlowRow key={row} row={row} />)}</ul>
const OneSlowComponent = ({ version }: { version: string }) => (rows.forEach(slowRowWork), <p data-query={version} />)

test.each([
  ['an urgent update blocks for the whole timeline', false, Timeline, rows.length],
  ['a transition still blocks for one slow component', true, OneSlowComponent, rows.length],
  ['a transition stops between components', true, Timeline, undefined],
])('rerender-transitions: %s', async (_name, transition, Slow, blocked) => {
  function Tracker() {
    const [version, setVersion] = useState('')
    const update = (value: string) => (transition ? startTransition(() => setVersion(value)) : setVersion(value))
    return <><input onChange={(e) => update(e.target.value)} /><Slow version={version} /></>
  }
  const most = await rowsWithoutBreak(<Tracker />)
  if (blocked) expect(most).toBe(blocked)
  else expect(most).toBeLessThan(rows.length / 4)
})

test.each([
  ['one filter call in useMemo blocks until it returns', true, true],
  ['rows without memo render in the urgent update too', false, false],
  ['input can interrupt memoized rows that match one item each', false, true],
])('rerender-use-deferred-value: %s', async (_name, oneFilter, wrap) => {
  const matches = (_row: string, _query: string) => (slowRowWork(), true)
  const Row = ({ row, query }: { row: string; query: string }) => (matches(row, query) ? <li>{row}</li> : null)
  const Split = ({ query }: { query: string }) => <ul data-query={query}>{rows.map((row) => <Row key={row} row={row} query={query} />)}</ul>
  const Filtered = ({ query }: { query: string }) => <p data-query={query}>{useMemo(() => rows.filter((row) => matches(row, query)), [query]).length}</p>
  const Plain = oneFilter ? Filtered : Split
  const Results = wrap ? memo(Plain) : Plain
  function Search() {
    const [query, setQuery] = useState('')
    const deferred = useDeferredValue(query)
    return <><input value={query} onChange={(e) => setQuery(e.target.value)} /><Results query={deferred} /></>
  }
  const most = await rowsWithoutBreak(<Search />)
  if (!oneFilter && wrap) expect(most).toBeLessThan(rows.length / 4)
  else expect(most).toBe(rows.length)
})
