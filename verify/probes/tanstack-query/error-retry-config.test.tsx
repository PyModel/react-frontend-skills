import { expect, test, vi } from 'vitest'
import { environmentManager } from '@tanstack/react-query'
import { newClient, wait } from './harness'

test('retryDelay receives 0 for the first retry', async () => {
  const retryDelay = vi.fn((_attempt: number) => 1)
  await newClient().query({ queryKey: ['a'], queryFn: async () => { throw new Error('no') }, retry: 4, retryDelay }).catch(() => {})
  expect(retryDelay.mock.calls.slice(0, 4).map(([attempt]) => attempt)).toEqual([0, 1, 2, 3])
})

test('on the server the default is no retry', async () => {
  const queryFn = vi.fn(async () => { throw new Error('no') })
  environmentManager.setIsServer(() => true)
  const { QueryObserver, QueryClient } = await import('@tanstack/react-query')
  new QueryObserver(new QueryClient(), { queryKey: ['a'], queryFn, retryDelay: 1 }).subscribe(() => {})
  await wait(15)
  environmentManager.setIsServer(() => false)
  expect(queryFn).toHaveBeenCalledTimes(1)
})

test('the default backoff waits 1s, 2s and 4s', async () => {
  vi.useFakeTimers()
  const at: number[] = []
  const start = Date.now()
  const done = newClient().query({ queryKey: ['a'], retry: 3, queryFn: async () => { at.push(Date.now() - start); throw new Error('no') } }).catch(() => {})
  await vi.advanceTimersByTimeAsync(10_000)
  await done
  expect(at).toEqual([0, 1000, 3000, 7000])
  vi.useRealTimers()
})

test('with retry: 5 the default backoff sends the last request after 31 seconds', async () => {
  vi.useFakeTimers()
  let last = 0
  const start = Date.now()
  const done = newClient().query({ queryKey: ['a'], retry: 5, queryFn: async () => { last = Date.now() - start; throw new Error('no') } }).catch(() => {})
  await vi.advanceTimersByTimeAsync(60_000)
  await done
  expect(last).toBe(31_000)
  vi.useRealTimers()
})
