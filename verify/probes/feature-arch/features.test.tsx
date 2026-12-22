import { QueryClient, QueryClientProvider, QueryErrorResetBoundary, useQuery, useSuspenseQuery } from '@tanstack/react-query'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { Component, createContext, memo, Suspense, useContext, useEffect, useState, type ReactNode } from 'react'
import { ErrorBoundary } from 'react-error-boundary'
import { createMemoryRouter, Link, useParams } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { afterEach, expect, test, vi } from 'vitest'
import { create, createStore, useStore, type StoreApi } from 'zustand'
import { useShallow } from 'zustand/shallow'

afterEach(cleanup)
const flush = () => act(() => new Promise<void>((resolve) => setTimeout(resolve, 20)))

test('bound-callbacks-over-events: an event is lost when no subscriber is mounted', () => {
  const listeners = new Set<() => void>()
  const bus = { emit: () => listeners.forEach((listener) => listener()), on: (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener) } } }
  const cart = create<{ lines: string[] }>()(() => ({ lines: ['desk'] }))
  const CartSync = () => { useEffect(() => bus.on(() => cart.setState({ lines: [] })), []); return null }

  const checkoutWithoutCart = render(<button onClick={bus.emit}>order</button>)
  fireEvent.click(screen.getByText('order'))
  expect(cart.getState().lines).toEqual(['desk'])
  checkoutWithoutCart.unmount()

  render(<><CartSync /><button onClick={bus.emit}>order</button></>)
  fireEvent.click(screen.getByText('order'))
  expect(cart.getState().lines).toEqual([])
})

test('fstate-context-sparingly: a context reader renders for a field that it does not use, a selector does not', () => {
  const Cart = createContext({ lines: ['desk'], note: '' })
  const useCart = create<{ lines: string[]; note: string }>()(() => ({ lines: ['desk'], note: '' }))
  const renders = { context: 0, store: 0 }
  // memo rules out a render that is caused by the parent
  const ContextBadge = memo(() => { renders.context++; return <i>{useContext(Cart).lines.length}</i> })
  const StoreBadge = memo(() => { renders.store++; return <i>{useCart((state) => state.lines.length)}</i> })
  const lines = ['desk']
  function Page() {
    const [note, setNote] = useState('')
    return <Cart value={{ lines, note }}><ContextBadge /><StoreBadge /><button onClick={() => { setNote('a'); useCart.setState({ note: 'a' }) }}>note</button></Cart>
  }
  render(<Page />)
  fireEvent.click(screen.getByText('note'))
  expect(renders).toEqual({ context: 2, store: 1 })
})

test('fstate-context-sparingly: a selector that builds a new array never settles, useShallow repairs it', () => {
  const silence = vi.spyOn(console, 'error').mockImplementation(() => {})
  const useCart = create<{ lines: number[] }>()(() => ({ lines: [1, 2, 3] }))
  const Bad = () => <i>{useCart((state) => state.lines.filter((line) => line > 1)).length}</i>
  const Good = () => <b>{useCart(useShallow((state) => state.lines.filter((line) => line > 1))).length}</b>
  expect(() => render(<Bad />)).toThrow('Maximum update depth exceeded')
  silence.mockRestore()
  const { container } = render(<Good />)
  expect(container.textContent).toBe('2')
})

test('fstate-reset-on-unmount: a module store keeps the old step; local state and a store per mount start again', () => {
  const useCheckout = create<{ step: number }>()(() => ({ step: 1 }))
  const ModuleStore = () => { const step = useCheckout((state) => state.step); return <button onClick={() => useCheckout.setState({ step: step + 1 })}>{step}</button> }
  const Local = () => { const [step, setStep] = useState(1); return <button onClick={() => setStep(step + 1)}>{step}</button> }
  const Store = createContext<StoreApi<{ step: number }> | null>(null)
  const Reader = () => { const store = useContext(Store)!; const step = useStore(store, (state) => state.step); return <button onClick={() => store.setState({ step: step + 1 })}>{step}</button> }
  const PerMount = () => { const [store] = useState(() => createStore<{ step: number }>()(() => ({ step: 1 }))); return <Store value={store}><Reader /></Store> }

  const secondVisit = (Page: () => ReactNode) => {
    const first = render(<Page />)
    fireEvent.click(screen.getByRole('button'))
    expect(screen.getByRole('button').textContent).toBe('2')
    first.unmount()
    const second = render(<Page />)
    const step = screen.getByRole('button').textContent
    second.unmount()
    return step
  }
  expect([secondVisit(ModuleStore), secondVisit(Local), secondVisit(PerMount)]).toEqual(['2', '1', '1'])
})

test('fstate-lift-minimally: state in the page renders its siblings, state in the feature does not', () => {
  let footer = 0
  const Footer = () => { footer++; return null }
  const Search = () => { const [text, setText] = useState(''); return <input value={text} onChange={(event) => setText(event.target.value)} /> }
  const High = () => { const [text, setText] = useState(''); return <><input value={text} onChange={(event) => setText(event.target.value)} /><Footer /></> }
  const Low = () => <><Search /><Footer /></>
  const count = (Page: () => ReactNode) => { footer = 0; const view = render(<Page />); fireEvent.change(screen.getByRole('textbox'), { target: { value: 'a' } }); view.unmount(); return footer }
  expect([count(High), count(Low)]).toEqual([2, 1])
})

const withClient = (ui: ReactNode, client = new QueryClient({ defaultOptions: { queries: { retry: false } } })) => render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>)

test('fquery-feature-scoped-keys: two features with the same key share one entry', async () => {
  const Profile = () => <i>{JSON.stringify(useQuery({ queryKey: ['user', '1'], queryFn: () => Promise.resolve({ name: 'Ana' }) }).data)}</i>
  const Audit = () => <b>{JSON.stringify(useQuery({ queryKey: ['user', '1'], queryFn: () => Promise.resolve({ lastLogin: 'today' }) }).data)}</b>
  const { container } = withClient(<><Profile /><Audit /></>)
  await flush()
  expect(container.querySelector('b')!.textContent).toBe('{"name":"Ana"}')
})

test('fquery-parallel-fetching: useQuery calls start together, useSuspenseQuery calls wait for each other', async () => {
  const run = async (Page: (props: { start: (name: string) => () => Promise<string> }) => ReactNode) => {
    const started: string[] = []
    const start = (name: string) => () => { started.push(name); return new Promise<string>(() => {}) } // stays pending, so load cannot start the second one
    const view = withClient(<Suspense fallback="loading"><Page start={start} /></Suspense>)
    await flush()
    const atOnce = [...started]
    view.unmount()
    return atOnce
  }
  expect(await run(({ start }) => { useQuery({ queryKey: ['a'], queryFn: start('a') }); useQuery({ queryKey: ['b'], queryFn: start('b') }); return null })).toEqual(['a', 'b'])
  expect(await run(({ start }) => { useSuspenseQuery({ queryKey: ['a'], queryFn: start('a') }); useSuspenseQuery({ queryKey: ['b'], queryFn: start('b') }); return null })).toEqual(['a'])
})

test('fquery-parallel-fetching: await one after the other, and Promise.all', async () => {
  const log: string[] = []
  const get = async (name: string) => { log.push(`start ${name}`); await Promise.resolve(); log.push(`end ${name}`); return name }
  await get('user'); await get('orders')
  expect(log).toEqual(['start user', 'end user', 'start orders', 'end orders'])
  log.length = 0
  await Promise.all([get('user'), get('orders')])
  expect(log.slice(0, 2)).toEqual(['start user', 'start orders'])
})

test('fquery-avoid-n-plus-one: requests of the two PostList versions for 50 posts', async () => {
  let requests = 0
  const getPosts = async () => { requests++; return Array.from({ length: 50 }, (_, id) => ({ id, authorId: `user-${id % 7}` })) }
  const getUser = async (id: string) => { requests++; return { id, name: `Name ${id}` } }
  const getUsersByIds = async (ids: string[]) => { requests++; return ids.map((id) => ({ id, name: `Name ${id}` })) }

  const perRow = await Promise.all((await getPosts()).map(async (post) => (await getUser(post.authorId)).name))
  expect(requests).toBe(51)

  requests = 0
  const posts = await getPosts()
  const authors = await getUsersByIds([...new Set(posts.map((post) => post.authorId))])
  const byId = new Map(authors.map((author) => [author.id, author]))
  expect(posts.map((post) => byId.get(post.authorId)?.name)).toEqual(perRow)
  expect(requests).toBe(2)
})

test('fcomp-single-responsibility, fstate-server-state-separation: a failed query is shown, one failed part does not hide the other', async () => {
  const down = () => Promise.reject(new Error('down'))
  const LoadError = ({ onRetry }: { onRetry: () => void }) => <button onClick={onRetry}>Retry</button>
  const PostPage = ({ getPost }: { getPost: () => Promise<string> }) => {
    const post = useQuery({ queryKey: ['post'], queryFn: getPost })
    const comments = useQuery({ queryKey: ['comments'], queryFn: down })
    if (!post.data) return post.error ? <LoadError onRetry={() => post.refetch()} /> : <i>skeleton</i>
    return <article>{post.data}{comments.data && <ul />}{comments.error && <LoadError onRetry={() => comments.refetch()} />}</article>
  }
  const failed = withClient(<PostPage getPost={down} />)
  expect(failed.container.textContent).toBe('skeleton')
  await flush()
  expect(failed.container.textContent).toBe('Retry')
  failed.unmount()

  const partial = withClient(<PostPage getPost={() => Promise.resolve('Post ')} />)
  await flush()
  expect(partial.container.textContent).toBe('Post Retry')
})

test('fcomp-error-boundaries: only the failing feature shows the fallback, and a retry loads it again', async () => {
  const silence = vi.spyOn(console, 'error').mockImplementation(() => {})
  let fail = true
  const Orders = () => <p>{useSuspenseQuery({ queryKey: ['orders'], queryFn: () => (fail ? Promise.reject(new Error('down')) : Promise.resolve('3 orders')) }).data}</p>
  withClient(
    <>
      <QueryErrorResetBoundary>
        {({ reset }) => (
          <ErrorBoundary onReset={reset} fallbackRender={({ resetErrorBoundary }) => <button onClick={resetErrorBoundary}>Try again</button>}>
            <Suspense><Orders /></Suspense>
          </ErrorBoundary>
        )}
      </QueryErrorResetBoundary>
      <p>Messages</p>
    </>
  )
  await flush()
  expect(screen.getByText('Messages')).toBeInstanceOf(HTMLElement)
  fail = false
  fireEvent.click(screen.getByText('Try again'))
  await flush()
  expect(screen.getByText('3 orders')).toBeInstanceOf(HTMLElement)
  silence.mockRestore()
})

test('fcomp-error-boundaries: a boundary does not catch an error in an event handler', () => {
  class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
    state = { failed: false }
    static getDerivedStateFromError = () => ({ failed: true })
    render() { return this.state.failed ? 'fallback' : this.props.children }
  }
  const reported: string[] = []
  const listen = (event: ErrorEvent) => { event.preventDefault(); reported.push(event.message) }
  window.addEventListener('error', listen)
  render(<Boundary><button onClick={() => { throw new Error('in handler') }}>go</button></Boundary>)
  fireEvent.click(screen.getByText('go'))
  window.removeEventListener('error', listen)
  expect([reported, screen.getByText('go').tagName]).toEqual([['in handler'], 'BUTTON'])
})

test('bound-feature-scoped-routing, struct-app-layer: useParams depends on the route, a lazy Component is loaded on navigation', async () => {
  const Profile = () => <Link to={`/users/${useParams().userId}/settings`}>Settings</Link>
  const loaded = vi.fn(async () => () => <h1>Checkout</h1>)
  const router = createMemoryRouter([
    { path: '/users/:userId', Component: Profile },
    { path: '/me', Component: Profile },
    { path: '/checkout', lazy: { Component: loaded } },
  ], { initialEntries: ['/users/7'] })
  render(<RouterProvider router={router} />)
  expect(screen.getByRole('link').getAttribute('href')).toBe('/users/7/settings')
  await act(() => router.navigate('/me'))
  expect(screen.getByRole('link').getAttribute('href')).toBe('/users/undefined/settings')
  expect(loaded).not.toHaveBeenCalled()
  await act(() => router.navigate('/checkout'))
  expect(screen.getByRole('heading').textContent).toBe('Checkout')
})
