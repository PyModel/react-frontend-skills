import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { useEffect, useState } from 'react'
import useSWR, { SWRConfig } from 'swr'
import useSWRImmutable from 'swr/immutable'
import useSWRSubscription from 'swr/subscription'
import { afterEach, expect, test, vi } from 'vitest'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const keyCallbacks = new Map<string, Set<() => void>>()
function useKeyboardShortcut(key: string, callback: () => void) {
  useEffect(() => {
    if (!keyCallbacks.has(key)) keyCallbacks.set(key, new Set())
    keyCallbacks.get(key)!.add(callback)
    return () => {
      const set = keyCallbacks.get(key)
      set?.delete(callback)
      if (set?.size === 0) keyCallbacks.delete(key)
    }
  }, [key, callback])
  useSWRSubscription('global-keydown', () => {
    const handler = (e: KeyboardEvent) => {
      if (e.metaKey && keyCallbacks.has(e.key)) keyCallbacks.get(e.key)!.forEach((cb) => cb())
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  })
}

test('client-event-listeners: three hooks share one listener, also after the first owner unmounts', () => {
  const add = vi.spyOn(window, 'addEventListener')
  const remove = vi.spyOn(window, 'removeEventListener')
  const hits: string[] = []
  const Shortcut = ({ name }: { name: string }) => {
    useKeyboardShortcut(name, () => hits.push(name))
    return null
  }
  const keydown = (spy: typeof add | typeof remove) => spy.mock.calls.filter(([type]) => type === 'keydown').length
  const press = (key: string) => window.dispatchEvent(new KeyboardEvent('keydown', { key, metaKey: true }))
  const view = render(<><Shortcut key="a" name="a" /><Shortcut key="b" name="b" /><Shortcut key="c" name="c" /></>)
  expect(keydown(add)).toBe(1)
  press('b')
  view.rerender(<><Shortcut key="b" name="b" /><Shortcut key="c" name="c" /></>)
  press('c')
  press('a')
  expect(hits).toEqual(['b', 'c'])
  view.unmount()
  expect(keydown(add) - keydown(remove)).toBe(0)
})

test('client-swr-dedup: effects fetch once per instance, useSWR once in total', async () => {
  const fetcher = vi.fn(async () => 'users')
  const manual = vi.fn(async () => 'users')
  const Manual = () => {
    const [data, setData] = useState<string>()
    useEffect(() => void manual().then(setData), [])
    return <i>{data}</i>
  }
  const Shared = () => <b>{useSWR('/api/users', fetcher).data}</b>
  render(<SWRConfig value={{ provider: () => new Map() }}><Manual /><Manual /><Manual /><Shared /><Shared /><Shared /></SWRConfig>)
  await waitFor(() => expect(screen.getAllByText('users')).toHaveLength(6))
  expect(manual).toHaveBeenCalledTimes(3)
  expect(fetcher).toHaveBeenCalledTimes(1)
})

test('client-swr-dedup: useSWRImmutable does not revalidate on focus', async () => {
  const immutable = vi.fn(async () => 'config')
  const mutable = vi.fn(async () => 'config')
  const App = () => <><b>{useSWRImmutable('/immutable', immutable).data}</b><b>{useSWR('/mutable', mutable, { focusThrottleInterval: 0, dedupingInterval: 0 }).data}</b></>
  render(<SWRConfig value={{ provider: () => new Map() }}><App /></SWRConfig>)
  await waitFor(() => expect(screen.getAllByText('config')).toHaveLength(2))
  await new Promise((resolve) => setTimeout(resolve, 20))
  window.dispatchEvent(new Event('focus'))
  await waitFor(() => expect(mutable.mock.calls.length).toBeGreaterThan(1))
  expect(immutable).toHaveBeenCalledTimes(1)
})
