import { QueryClient, QueryClientProvider, QueryErrorResetBoundary, useQuery, useSuspenseQuery } from '@tanstack/react-query'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { Component, createContext, memo, Suspense, useActionState, useContext, useEffect, useState, useTransition, type ReactNode } from 'react'
import { ErrorBoundary } from 'react-error-boundary'
import { createMemoryRouter, Link, Outlet, useNavigate, useParams } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { afterEach, expect, test, vi } from 'vitest'
import { create, createStore, useStore, type StoreApi } from 'zustand'
import { useShallow } from 'zustand/shallow'

afterEach(cleanup)
const text = (view: { container: HTMLElement }, expected: string) => waitFor(() => expect(view.container.textContent).toBe(expected), { timeout: 10_000 })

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
  await text(withClient(<><Profile /><Audit /></>), '{"name":"Ana"}{"name":"Ana"}')
})

test('fquery-parallel-fetching: useQuery calls start together, useSuspenseQuery calls wait for each other', async () => {
  const run = async (Page: (props: { start: (name: string) => () => Promise<string> }) => ReactNode) => {
    const started: string[] = []
    const start = (name: string) => () => { started.push(name); return new Promise<string>(() => {}) } // stays pending, so load cannot start the second one
    const view = withClient(<Suspense fallback="loading"><Page start={start} /></Suspense>)
    await waitFor(() => expect(started).not.toEqual([]))
    await act(async () => {}) // a second query of the same render has started by now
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
  await text(failed, 'Retry')
  failed.unmount()

  await text(withClient(<PostPage getPost={() => Promise.resolve('Post ')} />), 'Post Retry')
})

test('fcomp-error-boundaries: only the failing feature shows the fallback, and a retry loads it again', async () => {
  const silence = vi.spyOn(console, 'error').mockImplementation(() => {})
  let fail = true
  const Orders = () => <p>{useSuspenseQuery({ queryKey: ['orders'], queryFn: () => (fail ? Promise.reject(new Error('down')) : Promise.resolve('3 orders')) }).data}</p>
  const view = withClient(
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
  await text(view, 'Try againMessages')
  fail = false
  fireEvent.click(screen.getByText('Try again'))
  await text(view, '3 ordersMessages')
  silence.mockRestore()
})

test('fcomp-error-boundaries: a failed refetch replaces good data only with throwOnError: true', async () => {
  const silence = vi.spyOn(console, 'error').mockImplementation(() => {})
  const afterRefetch = async (throwOnError: true | ((error: Error, query: { state: { data?: unknown } }) => boolean), expected: string) => {
    let fail = false
    const Orders = () => <>{useQuery({ queryKey: ['orders'], queryFn: () => (fail ? Promise.reject(new Error('down')) : Promise.resolve('3 orders')), throwOnError }).data}</>
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const view = withClient(<ErrorBoundary fallback="fallback"><Orders /></ErrorBoundary>, client)
    await text(view, '3 orders')
    fail = true
    await act(() => client.refetchQueries())
    expect(client.getQueryState(['orders'])?.error).toBeInstanceOf(Error)
    await text(view, expected)
    view.unmount()
  }
  await afterRefetch(true, 'fallback')
  await afterRefetch((_error, query) => query.state.data === undefined, '3 orders')
  silence.mockRestore()
})

test('fcomp-error-boundaries: a boundary catches an error in a form action and in the startTransition of useTransition', async () => {
  const silence = vi.spyOn(console, 'error').mockImplementation(() => {})
  const fail = async () => { await Promise.resolve(); throw new Error('down') }
  const FormAction = () => <form action={fail}><button>go</button></form>
  const Transition = () => { const [, startTransition] = useTransition(); return <button onClick={() => startTransition(fail)}>go</button> }
  for (const Feature of [FormAction, Transition]) {
    const view = render(<ErrorBoundary fallback="fallback"><Feature /></ErrorBoundary>)
    fireEvent.click(screen.getByText('go'))
    await text(view, 'fallback')
    view.unmount()
  }
  silence.mockRestore()
})

test('bound-callbacks-over-events, fquery-server-component-fetching: useActionState sends a double click once, a plain action twice', async () => {
  const send = vi.fn(async () => { await Promise.resolve(); return 2 })
  const Plain = () => { const [count, setCount] = useState(1); return <form action={async () => setCount(await send())}><button>{count}</button></form> }
  const Safe = () => { const [count, like, isPending] = useActionState(send, 1); return <form action={like}><button disabled={isPending}>{count}</button></form> }
  const requests = async (Feature: () => ReactNode) => {
    send.mockClear()
    const view = render(<Feature />)
    fireEvent.click(screen.getByRole('button'))
    fireEvent.click(screen.getByRole('button'))
    await text(view, '2')
    view.unmount()
    return send.mock.calls.length
  }
  expect([await requests(Plain), await requests(Safe)]).toEqual([2, 1])
})

test('test-shared-utilities: rerender keeps the provider only with the wrapper option', async () => {
  const silence = vi.spyOn(console, 'error').mockImplementation(() => {})
  const User = ({ id }: { id: string }) => <>{useQuery({ queryKey: [id], queryFn: () => Promise.resolve(id) }).data}</>
  const direct = withClient(<User id="a" />)
  await text(direct, 'a')
  expect(() => direct.rerender(<User id="b" />)).toThrow('No QueryClient set')
  const client = new QueryClient()
  const wrapped = render(<User id="a" />, { wrapper: ({ children }) => <QueryClientProvider client={client}>{children}</QueryClientProvider> })
  await text(wrapped, 'a')
  wrapped.rerender(<User id="b" />)
  await text(wrapped, 'b')
  silence.mockRestore()
})

test('test-integration-at-app-layer: a page alone has no router, layout or next page; its route has all three', async () => {
  const silence = vi.spyOn(console, 'error').mockImplementation(() => {})
  const useCart = create<{ lines: string[] }>()(() => ({ lines: ['desk'] }))
  const Layout = () => <><Link to="/cart">Cart, {useCart((state) => state.lines.length)} items</Link><Outlet /></>
  const CheckoutPage = () => {
    const navigate = useNavigate()
    return <form action={async () => { await Promise.resolve(); useCart.setState({ lines: [] }); navigate('/orders/1') }}><button>Place order</button></form>
  }
  const routes = [{ Component: Layout, children: [{ path: '/checkout', lazy: { Component: async () => CheckoutPage } }, { path: '/orders/:id', Component: () => <h1>Order confirmed</h1> }] }]
  expect(() => render(<CheckoutPage />)).toThrow('useNavigate() may be used only in the context of a <Router>')
  silence.mockRestore()

  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ['/checkout'] })} />)
  expect(screen.queryByText('Place order')).toBe(null) // the router loads the page first
  fireEvent.click(await screen.findByText('Place order', undefined, { timeout: 10_000 }))
  await screen.findByRole('heading', { name: 'Order confirmed' }, { timeout: 10_000 })
  expect(screen.getByRole('link').textContent).toBe('Cart, 0 items')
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
