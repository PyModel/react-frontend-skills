import { afterEach, expect, test, vi } from 'vitest'
import { focusManager, QueryObserver } from '@tanstack/react-query'
import { newClient, wait } from './harness'

afterEach(() => focusManager.setFocused(undefined))

test('a refetchOnWindowFocus function that returns true still refetches only stale data', async () => {
  for (const [staleTime, expected] of [[60_000, 1], [0, 2]] as const) {
    const client = newClient()
    client.mount()
    const queryFn = vi.fn(async () => 1)
    const unsubscribe = new QueryObserver(client, { queryKey: ['a'], queryFn, staleTime, refetchOnWindowFocus: () => true }).subscribe(() => {})
    await wait(5)
    focusManager.setFocused(false)
    focusManager.setFocused(true)
    await wait(10)
    expect(queryFn).toHaveBeenCalledTimes(expected)
    unsubscribe()
    client.unmount()
  }
})

test('a refetchInterval function stops polling when it returns false', async () => {
  let calls = 0
  const observer = new QueryObserver(newClient(), { queryKey: ['job'], queryFn: async () => (++calls < 3 ? 'running' : 'done'), refetchInterval: (query) => (query.state.data === 'done' ? false : 5) })
  const unsubscribe = observer.subscribe(() => {})
  await vi.waitFor(() => expect(calls).toBe(3), { timeout: 5000 })
  await wait(40) // eight more intervals
  expect(calls).toBe(3)
  unsubscribe()
})

test('refetchOnMount: false keeps stale cached data but still fetches when the cache is empty', async () => {
  const client = newClient()
  const queryFn = vi.fn(async () => 1)
  const options = { queryKey: ['a'], queryFn, refetchOnMount: false }
  new QueryObserver(client, options).subscribe(() => {})()
  await wait(5)
  expect(queryFn).toHaveBeenCalledTimes(1)
  new QueryObserver(client, options).subscribe(() => {})()
  await wait(5)
  expect(queryFn).toHaveBeenCalledTimes(1)
})

test('refetchInterval stops while the tab is hidden', async () => {
  let calls = 0
  const unsubscribe = new QueryObserver(newClient(), { queryKey: ['p'], queryFn: async () => ++calls, refetchInterval: 5 }).subscribe(() => {})
  await vi.waitFor(() => expect(calls).toBeGreaterThan(2), { timeout: 5000 })
  focusManager.setFocused(false)
  await wait(10)
  const whenHidden = calls
  await wait(40)
  expect(calls).toBe(whenHidden)
  unsubscribe()
})
