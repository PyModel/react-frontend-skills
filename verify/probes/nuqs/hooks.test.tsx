import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  createParser, createSerializer, debounce, parseAsArrayOf, parseAsBoolean, parseAsHex, parseAsIndex, parseAsInteger, parseAsIsoDate,
  parseAsJson, parseAsNativeArrayOf, parseAsString, parseAsStringLiteral, useQueryState, useQueryStates, type SingleParserBuilder,
} from 'nuqs'
import { NuqsAdapter } from 'nuqs/adapters/react'
import { NuqsTestingAdapter, withNuqsTestingAdapter, type OnUrlUpdateFunction, type UrlUpdateEvent } from 'nuqs/adapters/testing'
import { isParserBijective } from 'nuqs/testing'
import { memo, useState, type ReactNode } from 'react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { z } from 'zod'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})
beforeEach(() => history.replaceState(null, '', '/'))

function setup(ui: ReactNode, searchParams = '') {
  const updates: UrlUpdateEvent[] = []
  const view = render(ui, {
    wrapper: ({ children }) => <NuqsTestingAdapter searchParams={searchParams} hasMemory onUrlUpdate={(event) => updates.push(event)}>{children}</NuqsTestingAdapter>,
  })
  const click = (name = 'go') => act(async () => { view.getByText(name).click(); await new Promise((done) => setTimeout(done, 20)) })
  return { ...view, updates, click }
}

test('setters called in one tick make one URL update and one history entry', async () => {
  function Map() {
    const [, setLat] = useQueryState('lat', parseAsInteger.withOptions({ history: 'push' }))
    const [, setLng] = useQueryState('lng', parseAsInteger.withOptions({ history: 'push' }))
    return <button onClick={() => { setLat(1); setLng(2) }}>go</button>
  }
  const { updates, click } = setup(<Map />)
  await click()
  expect(updates.map((update) => update.queryString)).toEqual(['?lat=1&lng=2'])
})

test('useQueryStates updates a subset of its keys, and null clears only its own keys', async () => {
  function Map() {
    const [, setCoords] = useQueryStates({ lat: parseAsInteger, lng: parseAsInteger })
    return <><button onClick={() => setCoords({ lat: 5 })}>go</button><button onClick={() => setCoords(null)}>clear</button></>
  }
  const { updates, click } = setup(<Map />, '?lat=1&lng=2&other=3')
  await click()
  await click('clear')
  expect(updates.map((update) => update.queryString)).toEqual(['?lat=5&lng=2&other=3', '?other=3'])
})

test('two updates from a closure add once, two functional updates add twice', async () => {
  function Counter() {
    const [count, setCount] = useQueryState('count', parseAsInteger.withDefault(0))
    return <><button onClick={() => { setCount(count + 1); setCount(count + 1) }}>go</button><button onClick={() => { setCount((c) => c + 1); setCount((c) => c + 1) }}>fn</button><p>{count}</p></>
  }
  const { container, click } = setup(<Counter />)
  await click()
  expect(container.querySelector('p')!.textContent).toBe('1')
  await click('fn')
  expect(container.querySelector('p')!.textContent).toBe('3')
})

test('an empty string stays in the URL without a default, and is removed when it equals the default', async () => {
  function Search() {
    const [, setQ] = useQueryState('q')
    const [, setD] = useQueryState('d', parseAsString.withDefault(''))
    return <button onClick={() => { setQ(''); setD('') }}>go</button>
  }
  const { updates, click } = setup(<Search />, '?q=a&d=b')
  await click()
  expect(updates[0]!.queryString).toBe('?q=')
})

test('the setter resolves to URLSearchParams, whose string has no question mark', async () => {
  let result: unknown
  function Share() {
    const [, setQ] = useQueryState('q')
    return <button onClick={async () => { result = await setQ('a b') }}>go</button>
  }
  const { click } = setup(<Share />)
  await click()
  expect(result).toBeInstanceOf(URLSearchParams)
  expect(String(result)).toBe('q=a+b')
})

test('the browser URL changes when the setter promise resolves, not at the call', async () => {
  const seen: string[] = []
  function Share() {
    const [, setQ] = useQueryState('q')
    return <button onClick={async () => { const done = setQ('a'); seen.push(location.search); await done; seen.push(location.search) }}>go</button>
  }
  const view = render(<NuqsAdapter><Share /></NuqsAdapter>)
  await act(async () => { view.getByText('go').click(); await new Promise((done) => setTimeout(done, 100)) })
  expect(seen).toEqual(['', '?q=a'])
})

test('call options win over parser options, those over hook options and adapter defaults', async () => {
  function Search() {
    const [, setState] = useQueryStates({ a: parseAsString.withOptions({ shallow: false }), b: parseAsString }, { scroll: true })
    return <><button onClick={() => setState({ a: '1' })}>parser</button><button onClick={() => setState({ a: '2' }, { shallow: true })}>call</button><button onClick={() => setState({ b: '1' })}>hook</button></>
  }
  const updates: UrlUpdateEvent[] = []
  const view = render(<NuqsTestingAdapter defaultOptions={{ scroll: false, history: 'push' }} onUrlUpdate={(event) => updates.push(event)}><Search /></NuqsTestingAdapter>)
  for (const name of ['parser', 'call', 'hook']) await act(async () => { view.getByText(name).click(); await new Promise((done) => setTimeout(done, 20)) })
  expect(updates.map(({ options }) => [options.shallow, options.scroll, options.history])).toEqual([[false, true, 'push'], [true, true, 'push'], [true, true, 'push']])
})

test('createSerializer returns the question mark, drops defaults and keeps the params of a base', () => {
  const serialize = createSerializer({ q: parseAsString, page: parseAsInteger.withDefault(1) })
  expect(serialize({ page: 2 })).toBe('?page=2')
  expect(serialize({ page: 1 })).toBe('')
  expect(serialize('/search?q=react&sort=asc', { page: 2 })).toBe('/search?q=react&sort=asc&page=2')
  expect(serialize('/search', { q: 'react', page: 1 })).toBe('/search?q=react')
})

test('what the built-in parsers accept and write', () => {
  expect(parseAsInteger.parse('12abc')).toBe(12)
  expect(parseAsInteger.parse('abc')).toBeNull()
  expect(parseAsInteger.parse('-5')).toBe(-5)
  expect(parseAsBoolean.parse('1')).toBe(false)
  expect([parseAsIndex.parse('1'), parseAsIndex.serialize(4), parseAsIndex.parse('0')]).toEqual([0, '5', -1])
  expect([parseAsHex.serialize(0xff0000), parseAsHex.serialize(0x0000ff)]).toEqual(['ff0000', 'ff'])
  expect(parseAsStringLiteral(['asc', 'desc']).parse('malicious')).toBeNull()
  const day = parseAsIsoDate.parse('2026-01-02')!
  expect(day.toISOString()).toBe('2026-01-02T00:00:00.000Z')
  expect(day.toLocaleDateString('en-US', { timeZone: 'America/New_York' })).toBe('1/1/2026')
  expect(parseAsIsoDate.serialize(new Date('2026-01-15T00:00:00+02:00'))).toBe('2026-01-14') // local midnight east of UTC
  expect(() => parseAsIsoDate.serialize(new Date(''))).toThrow(RangeError)
  expect(parseAsArrayOf(parseAsInteger).parse('1,x,3')).toEqual([1, 3])
  expect(parseAsNativeArrayOf(parseAsString).defaultValue).toEqual([])
})

test('parseAsJson returns null for malformed JSON and for data its schema rejects', () => {
  const parser = parseAsJson(z.object({ min: z.number() }))
  expect(parser.parse('notjson')).toBeNull()
  expect(parser.parse('{"min":"1"}')).toBeNull()
  expect(parser.parse('{"min":1}')).toEqual({ min: 1 })
  // A type argument without a validator: every value becomes null
  const unvalidated = (parseAsJson as unknown as () => SingleParserBuilder<{ min: number }>)()
  expect(unvalidated.parse('{"min":1}')).toBeNull()
})

test('eq decides whether a value equal to the default leaves the URL', async () => {
  const base = { parse: (query: string) => ({ id: query }), serialize: (value: { id: string }) => value.id }
  const run = async (parser: SingleParserBuilder<{ id: string }>) => {
    function Sort() {
      const [, setSort] = useQueryState('sort', parser.withDefault({ id: 'name' }))
      return <button onClick={() => setSort({ id: 'name' })}>go</button>
    }
    const { updates, click, unmount } = setup(<Sort />, '?sort=date')
    await click()
    unmount()
    return updates[0]!.queryString
  }
  expect(await run(createParser(base))).toBe('?sort=name')
  expect(await run(createParser({ ...base, eq: (a, b) => a.id === b.id }))).toBe('')
})

test('a custom parser that validates is bijective and rejects unknown values', () => {
  const columns = ['name', 'price'] as const
  const parser = createParser<{ id: (typeof columns)[number]; desc: boolean }>({
    parse(query) {
      const [column, direction] = query.split(':')
      const id = columns.find((name) => name === column)
      if (!id || (direction !== 'asc' && direction !== 'desc')) return null
      return { id, desc: direction === 'desc' }
    },
    serialize: ({ id, desc }) => `${id}:${desc ? 'desc' : 'asc'}`,
    eq: (a, b) => a.id === b.id && a.desc === b.desc,
  })
  expect(isParserBijective(parser, 'price:desc', { id: 'price', desc: true })).toBe(true)
  expect([parser.parse(':up'), parser.parse('secret:asc')]).toEqual([null, null])
})

test('the documented component test passes with withNuqsTestingAdapter', async () => {
  function Pagination() {
    const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1))
    return <button onClick={() => setPage((p) => p + 1)}>Page {page}</button>
  }
  const onUrlUpdate = vi.fn<OnUrlUpdateFunction>()
  render(<Pagination />, { wrapper: withNuqsTestingAdapter({ searchParams: '?page=5', onUrlUpdate }) })
  await userEvent.click(screen.getByRole('button', { name: 'Page 5' }))
  expect(screen.getByRole('button').textContent).toBe('Page 6')
  expect(onUrlUpdate).toHaveBeenCalledOnce()
  expect(onUrlUpdate.mock.calls[0]?.[0].queryString).toBe('?page=6')
})

test('a search form with an action keeps focus on submit and follows Back; a keyed input loses focus', async () => {
  function SearchForm({ keyed }: { keyed: boolean }) {
    const [query, setQuery] = useQueryState('q', parseAsString.withDefault(''))
    return (
      <form action={(data) => void setQuery(String(data.get('q')), { history: 'push' })}>
        <input key={keyed ? query : undefined} name="q" defaultValue={query} />
        <button>go</button>
      </form>
    )
  }
  const submit = async (keyed: boolean) => {
    history.pushState(null, '', '/')
    const view = render(<NuqsAdapter><SearchForm keyed={keyed} /></NuqsAdapter>)
    const input = () => view.container.querySelector('input')!
    for (const text of ['one', 'two']) {
      input().focus()
      fireEvent.change(input(), { target: { value: text } })
      await act(async () => { view.container.querySelector('form')!.requestSubmit(); await new Promise((done) => setTimeout(done, 100)) })
    }
    return { input, focused: document.activeElement === input() }
  }
  expect((await submit(true)).focused).toBe(false)
  cleanup()
  const { input, focused } = await submit(false)
  expect([focused, input().value, location.search]).toEqual([true, 'two', '?q=two'])
  await act(async () => { history.back(); await new Promise((done) => setTimeout(done, 100)) })
  expect([input().value, location.search]).toEqual(['one', '?q=one'])
})

test('a filter change that resets the page is one update without scroll or a history entry', async () => {
  function Search() {
    const [, setFilter] = useQueryState('filter', parseAsString.withDefault(''))
    const [, setPage] = useQueryState('page', parseAsInteger.withDefault(1).withOptions({ scroll: true, history: 'push' }))
    return <button onClick={() => { setFilter('active'); setPage(null, { scroll: false, history: 'replace' }) }}>go</button>
  }
  const { updates, click } = setup(<Search />, '?page=5')
  await click()
  expect(updates.map(({ queryString, options }) => [queryString, options.scroll, options.history])).toEqual([['?filter=active', false, 'replace']])
})

test('the React adapter does not re-render a hook on another key', async () => {
  let renders = 0
  const Other = () => { useQueryState('other'); renders++; return null }
  const Owner = () => { const [, setQ] = useQueryState('q'); return <button onClick={() => setQ('a')}>go</button> }
  const view = render(<NuqsAdapter><Owner /><Other /></NuqsAdapter>)
  const before = renders
  await act(async () => { view.getByText('go').click(); await new Promise((done) => setTimeout(done, 100)) })
  expect([location.search, renders - before]).toEqual(['?q=a', 0])
})

test('urlKeys renames the keys in the URL only', async () => {
  function Map() {
    const [coords, setCoords] = useQueryStates({ latitude: parseAsInteger.withDefault(0) }, { urlKeys: { latitude: 'lat' } })
    return <button onClick={() => setCoords({ latitude: 4 })}>{`at ${coords.latitude}`}</button>
  }
  const { updates, click } = setup(<Map />, '?lat=3')
  await click('at 3')
  expect(updates[0]!.queryString).toBe('?lat=4')
})

test('hooks on one key with different parsers share the last value that was set', async () => {
  function Mixed() {
    const [int] = useQueryState('foo', parseAsInteger)
    const [text, setText] = useQueryState('foo')
    return <><button onClick={() => setText('abc')}>go</button><p>{`${int} ${text}`}</p></>
  }
  const { container, click } = setup(<Mixed />, '?foo=1')
  await click()
  expect(container.querySelector('p')!.textContent).toBe('abc abc')
})

test('a hook without an adapter throws', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  function Search() {
    return <p>{useQueryState('q')[0]}</p>
  }
  expect(() => render(<Search />)).toThrow(/nuqs requires an adapter.*NUQS-404/s)
})

test('value={null} leaves the old text in the input after a clear', async () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => {})
  function Search({ fallback }: { fallback?: string }) {
    const [q, setQ] = useQueryState('q')
    return <><input value={(q ?? fallback)!} onChange={(event) => setQ(event.target.value)} /><button onClick={() => setQ(null)}>go</button></>
  }
  const bad = setup(<Search />, '?q=react')
  await bad.click()
  expect(bad.container.querySelector('input')!.value).toBe('react')
  expect(error).toHaveBeenCalled()
  bad.unmount()
  const good = setup(<Search fallback="" />, '?q=react')
  await good.click()
  expect(good.container.querySelector('input')!.value).toBe('')
})

test('the testing adapter keeps its first URL unless hasMemory is set', async () => {
  const urls: string[] = []
  function Two() {
    const [, setA] = useQueryState('a')
    const [, setB] = useQueryState('b')
    return <><button onClick={() => setA('1')}>a</button><button onClick={() => setB('1')}>b</button></>
  }
  const view = render(<NuqsTestingAdapter onUrlUpdate={(event) => urls.push(event.queryString)}><Two /></NuqsTestingAdapter>)
  for (const name of ['a', 'b']) await act(async () => { view.getByText(name).click(); await new Promise((done) => setTimeout(done, 20)) })
  expect(urls).toEqual(['?a=1', '?b=1'])
})

test('a state change re-renders children of the hook owner, not a memoized child or a sibling', async () => {
  const renders = { child: 0, memo: 0, sibling: 0 }
  const Child = () => { renders.child++; return null }
  const Memo = memo(() => { renders.memo++; return null })
  const Sibling = () => { renders.sibling++; return null }
  function Owner() {
    const [, setQ] = useQueryState('q')
    return <><button onClick={() => setQ('a')}>go</button><Child /><Memo /></>
  }
  const view = render(<NuqsAdapter><Owner /><Sibling /></NuqsAdapter>)
  const before = { ...renders }
  await act(async () => { view.getByText('go').click(); await new Promise((done) => setTimeout(done, 100)) })
  expect(renders.child).toBeGreaterThan(before.child)
  expect([renders.memo, renders.sibling]).toEqual([before.memo, before.sibling])
})

test('push adds a history entry per change, replace adds none, and Back updates the hook but not a copy in useState', async () => {
  function Pages({ history: mode }: { history: 'push' | 'replace' }) {
    const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1).withOptions({ history: mode }))
    const [copy] = useState(page)
    return <><button onClick={() => setPage((p) => p + 1)}>go</button><p>{`${page} ${copy}`}</p></>
  }
  const next = (view: ReturnType<typeof render>) => act(async () => { view.getByText('go').click(); await new Promise((done) => setTimeout(done, 100)) })
  const text = (view: ReturnType<typeof render>) => view.container.querySelector('p')!.textContent
  history.pushState(null, '', '/') // drops the forward entries of earlier tests
  const start = history.length
  const replace = render(<NuqsAdapter><Pages history="replace" /></NuqsAdapter>)
  await next(replace)
  await next(replace)
  expect([history.length - start, location.search]).toEqual([0, '?page=3'])
  replace.unmount()

  history.replaceState(null, '', '/')
  const push = render(<NuqsAdapter><Pages history="push" /></NuqsAdapter>)
  await next(push)
  await next(push)
  expect([history.length - start, text(push)]).toEqual([2, '3 1'])
  await act(async () => { history.back(); await new Promise((done) => setTimeout(done, 100)) })
  expect([location.search, text(push)]).toEqual(['?page=2', '2 1'])
})

test('debounce delays the URL, not the state; a call without it writes at once', async () => {
  function Search() {
    const [q, setQ] = useQueryState('q', parseAsString.withDefault(''))
    return <input value={q} onChange={(event) => setQ(event.target.value, { limitUrlUpdates: event.target.value ? debounce(150) : undefined })} />
  }
  const view = render(<NuqsAdapter><Search /></NuqsAdapter>)
  const input = view.container.querySelector('input')!
  const type = (value: string) => act(async () => { fireEvent.change(input, { target: { value } }); await new Promise((done) => setTimeout(done, 60)) })
  await type('r')
  await type('re')
  expect([input.value, location.search]).toEqual(['re', ''])
  await act(() => new Promise((done) => setTimeout(done, 200)))
  expect(location.search).toBe('?q=re')
  await type('')
  expect(location.search).toBe('')
})

test('debug logs need the nuqs/debug import and the localStorage flag', async () => {
  const logs = vi.spyOn(console, 'log').mockImplementation(() => {})
  localStorage.setItem('debug', 'nuqs')
  function Counter() {
    const [count, setCount] = useQueryState('count', parseAsInteger.withDefault(0))
    return <button onClick={() => setCount(count + 1)}>go</button>
  }
  const first = setup(<Counter />)
  await first.click()
  expect(logs).not.toHaveBeenCalled()
  first.unmount()
  await import('nuqs/debug')
  const second = setup(<Counter />)
  await second.click()
  expect(logs.mock.calls.map(([message]) => String(message))).toContain('[nuq+ %s `%s`] setState: %O')
  localStorage.removeItem('debug')
})
