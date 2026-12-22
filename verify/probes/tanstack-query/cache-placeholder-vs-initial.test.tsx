import { expect, test, vi } from 'vitest'
import { keepPreviousData, QueryObserver } from '@tanstack/react-query'
import { newClient, wait } from './harness'

test('initialData is stored and counts as fresh, so nothing is fetched; placeholderData is neither', async () => {
  for (const [option, stored, requests] of [['initialData', 'Loading...', 0], ['placeholderData', undefined, 1]] as const) {
    const client = newClient({ staleTime: 60_000 })
    const queryFn = vi.fn(async () => 'Ada')
    const observer = new QueryObserver(client, { queryKey: ['u'], queryFn, [option]: 'Loading...' })
    observer.subscribe(() => {})
    expect(observer.getCurrentResult().data).toBe('Loading...')
    expect(observer.getCurrentResult().isPlaceholderData).toBe(option === 'placeholderData')
    expect(client.getQueryData(['u'])).toBe(stored)
    await wait(5)
    expect(queryFn).toHaveBeenCalledTimes(requests)
  }
})

test('the placeholder disappears when the first fetch fails', async () => {
  const observer = new QueryObserver(newClient(), { queryKey: ['u'], queryFn: async (): Promise<string> => { throw new Error('down') }, placeholderData: 'Loading...' })
  observer.subscribe(() => {})
  await wait(5)
  expect([observer.getCurrentResult().status, observer.getCurrentResult().data]).toEqual(['error', undefined])
})

test('keepPreviousData shows the old page while the next key loads', async () => {
  const client = newClient()
  const options = (page: number) => ({ queryKey: ['p', page], queryFn: async () => { await wait(3); return page }, placeholderData: keepPreviousData })
  const observer = new QueryObserver(client, options(1))
  observer.subscribe(() => {})
  await wait(8)
  observer.setOptions(options(2))
  expect([observer.getCurrentResult().data, observer.getCurrentResult().isPlaceholderData]).toEqual([1, true])
  await wait(8)
  expect(observer.getCurrentResult().data).toBe(2)
})
