import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { Activity, act, useEffect, useState, useTransition } from 'react'
import { preconnect, prefetchDNS, preinit, preload } from 'react-dom'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { ErrorBoundary } from 'react-error-boundary'
import { afterEach, expect, test, vi } from 'vitest'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

test('rendering-activity: hidden content keeps state and DOM, loses its effects, and still re-renders', () => {
  const log: string[] = []
  function Menu({ label }: { label: string }) {
    const [id] = useState(() => Math.random())
    log.push('render ' + label)
    useEffect(() => {
      log.push('mount')
      return () => void log.push('unmount')
    }, [])
    return <p data-id={id}>{label}</p>
  }
  const App = ({ open, label }: { open: boolean; label: string }) => (
    <Activity mode={open ? 'visible' : 'hidden'}><Menu label={label} /></Activity>
  )
  const view = render(<App open label="a" />)
  const node = view.container.querySelector('p')!
  const id = node.dataset.id
  view.rerender(<App open={false} label="b" />)
  expect(node.style.display).toBe('none')
  expect(log).toContain('unmount')
  expect(log).toContain('render b')
  view.rerender(<App open label="b" />)
  expect(view.container.querySelector('p')).toBe(node)
  expect(node.dataset.id).toBe(id)
  expect(log.filter((entry) => entry === 'mount')).toHaveLength(2)
})

test('rendering-conditional-render: && renders 0 and NaN, a comparison renders nothing', () => {
  expect(renderToString(<div>{0 && <b />}</div>)).toBe('<div>0</div>')
  expect(renderToString(<div>{Number.NaN && <b />}</div>)).toBe('<div>NaN</div>')
  const count: number = 0
  expect(renderToString(<div>{count > 0 ? <b /> : null}</div>)).toBe('<div></div>')
})

test('rendering-hoist-jsx: React skips a child when it gets the same element object again', () => {
  const renders = { inline: 0, hoisted: 0 }
  const Inline = () => (renders.inline++, null)
  const Hoisted = () => (renders.hoisted++, null)
  const hoisted = <Hoisted />
  const Container = ({ n }: { n: number }) => <div data-n={n}><Inline />{hoisted}</div>
  const view = render(<Container n={1} />)
  view.rerender(<Container n={2} />)
  expect(renders).toEqual({ inline: 2, hoisted: 1 })
})

async function hydrate(element: React.ReactNode, html: string, beforeHydration: (root: HTMLElement) => void = () => {}) {
  const errors = vi.spyOn(console, 'error').mockImplementation(() => {})
  const recovered: unknown[] = []
  const root = document.body.appendChild(document.createElement('div'))
  root.innerHTML = html
  beforeHydration(root)
  const app = await act(async () => hydrateRoot(root, element, { onRecoverableError: (e) => recovered.push(e) }))
  const result = { html: root.innerHTML, errors: errors.mock.calls.length, recovered: recovered.length }
  await act(async () => app.unmount())
  root.remove()
  errors.mockRestore()
  return result
}

test('rendering-hydration-no-flicker: the class from the script stays, and suppressHydrationWarning silences the report', async () => {
  const script = { __html: 'void 0' }
  const App = ({ quiet }: { quiet: boolean }) => (
    <div id="theme" suppressHydrationWarning={quiet}><script dangerouslySetInnerHTML={script} />text</div>
  )
  const setClass = (root: HTMLElement) => root.querySelector('#theme')!.classList.add('dark')
  const loud = await hydrate(<App quiet={false} />, renderToString(<App quiet={false} />), setClass)
  const quiet = await hydrate(<App quiet />, renderToString(<App quiet />), setClass)
  expect(loud.errors).toBeGreaterThan(0)
  expect(quiet.errors).toBe(0)
  expect(quiet.html).toContain('class="dark"')
})

test('rendering-hydration-suppress-warning: the server text stays after hydration', async () => {
  const quiet = await hydrate(<span suppressHydrationWarning>client</span>, '<span>server</span>')
  expect(quiet).toEqual({ html: '<span>server</span>', errors: 0, recovered: 0 })
  const loud = await hydrate(<span>client</span>, '<span>server</span>')
  expect(loud.html).toBe('<span>client</span>')
  expect(loud.recovered).toBeGreaterThan(0)
})

test('rendering-resource-hints: the calls become link elements in the server HTML', () => {
  function App() {
    prefetchDNS('https://analytics.example.com')
    preconnect('https://api.example.com', { crossOrigin: 'anonymous' })
    preload('/fonts/inter.woff2', { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' })
    preinit('/styles/critical.css', { as: 'style' })
    return <html><head /><body>content</body></html>
  }
  const html = renderToString(<App />)
  expect(html).toContain('rel="dns-prefetch"')
  expect(html).toMatch(/rel="preconnect"[^>]*crossorigin=""/i)
  expect(html).toMatch(/rel="preload"[^>]*as="font"/)
  expect(html).toMatch(/rel="stylesheet"[^>]*data-precedence="default"/)
})

test('rendering-usetransition-loading: a failed request leaves the manual spinner on; a transition reaches the error boundary', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  const fetchResults = async (_value: string): Promise<string[]> => { throw new Error('500') }
  function Manual() {
    const [isLoading, setIsLoading] = useState(false)
    const search = async (value: string) => {
      setIsLoading(true)
      await fetchResults(value)
      setIsLoading(false)
    }
    return <><input onChange={(e) => void search(e.target.value).catch(() => {})} />{isLoading && 'spinner'}</>
  }
  function Transition() {
    const [isPending, begin] = useTransition()
    return <><input onChange={(e) => begin(async () => void (await fetchResults(e.target.value)))} />{isPending && 'spinner'}</>
  }
  const typeInto = async (element: React.ReactNode) => {
    const view = render(<ErrorBoundary fallback="boundary">{element}</ErrorBoundary>)
    await act(async () => void fireEvent.change(screen.getByRole('textbox'), { target: { value: 'a' } }))
    const text = view.container.textContent
    view.unmount()
    return text
  }
  expect(await typeInto(<Manual />)).toBe('spinner')
  expect(await typeInto(<Transition />)).toBe('boundary')
})
