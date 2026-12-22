import { expect, test, vi } from 'vitest'
import { QueryObserver } from '@tanstack/react-query'
import { newClient } from './harness'

test('gcTime counts from the last unmount: mounted data outlives it, unused data does not outlive it even when fresh', async () => {
  vi.useFakeTimers()
  const client = newClient({ staleTime: 600_000, gcTime: 300_000 })
  const observer = new QueryObserver(client, { queryKey: ['a'], queryFn: async () => 1 })
  const unsubscribe = observer.subscribe(() => {})
  await vi.advanceTimersByTimeAsync(400_000)
  expect(client.getQueryData(['a'])).toBe(1)
  unsubscribe()
  await vi.advanceTimersByTimeAsync(299_000)
  expect(client.getQueryData(['a'])).toBe(1)
  await vi.advanceTimersByTimeAsync(2_000)
  expect(client.getQueryData(['a'])).toBeUndefined()
  vi.useRealTimers()
})

test("invalidation refetches staleTime Infinity but not 'static'", async () => {
  const client = newClient()
  for (const staleTime of [Infinity, 'static'] as const) {
    const queryFn = vi.fn(async () => 1)
    const observer = new QueryObserver(client, { queryKey: [String(staleTime)], queryFn, staleTime })
    const unsubscribe = observer.subscribe(() => {})
    await vi.waitFor(() => expect(client.getQueryData([String(staleTime)])).toBe(1))
    await client.invalidateQueries({ queryKey: [String(staleTime)] })
    expect(queryFn).toHaveBeenCalledTimes(staleTime === 'static' ? 1 : 2)
    unsubscribe()
  }
})

test('staleTime Infinity does not keep unused data: the default gcTime deletes it, and the next mount fetches again', async () => {
  vi.useFakeTimers()
  for (const [gcTime, requests] of [[undefined, 2], [Infinity, 1]] as const) {
    const queryFn = vi.fn(async () => 1)
    const client = newClient()
    const visit = async () => {
      const leave = new QueryObserver(client, { queryKey: ['config'], queryFn, staleTime: Infinity, gcTime }).subscribe(() => {})
      await vi.advanceTimersByTimeAsync(10)
      leave()
    }
    await visit()
    await vi.advanceTimersByTimeAsync(301_000)
    await visit()
    expect(queryFn).toHaveBeenCalledTimes(requests)
  }
  vi.useRealTimers()
})
