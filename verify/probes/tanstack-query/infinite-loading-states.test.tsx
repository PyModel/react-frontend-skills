import { expect, test } from 'vitest'
import { InfiniteQueryObserver } from '@tanstack/react-query'
import { newClient, wait } from './harness'

test('isLoadingError covers only a failed first load; a failed next page keeps the data', async () => {
  for (const failAt of [0, 1]) {
    const observer = new InfiniteQueryObserver(newClient(), {
      queryKey: ['posts'],
      queryFn: async ({ pageParam }) => { if (pageParam === failAt) throw new Error('down'); return pageParam },
      initialPageParam: 0,
      getNextPageParam: (last) => last + 1,
    })
    observer.subscribe(() => {})
    await wait(5)
    if (failAt === 1) await observer.fetchNextPage()
    const r = observer.getCurrentResult()
    expect([r.isLoadingError, r.isFetchNextPageError, r.data?.pages.length]).toEqual(failAt === 0 ? [true, false, undefined] : [false, true, 1])
  }
})

test('isPending stays false while the next page loads; isFetching is true for the first load, next page and refetch', async () => {
  const observer = new InfiniteQueryObserver(newClient(), {
    queryKey: ['posts'],
    queryFn: async ({ pageParam }) => { await wait(5); return pageParam },
    initialPageParam: 0,
    getNextPageParam: (last) => last + 1,
  })
  const states: string[] = []
  const flags = () => {
    const r = observer.getCurrentResult()
    return [r.isPending, r.isFetchingNextPage, r.isFetching, r.isRefetching].map(Number).join('')
  }
  const unsubscribe = observer.subscribe(() => states.push(flags()))
  expect(flags()).toBe('1010')
  await wait(15)
  const next = observer.fetchNextPage()
  await wait(1)
  expect(flags()).toBe('0110')
  await next
  const refetch = observer.refetch()
  await wait(1)
  expect(flags()).toBe('0011')
  await refetch
  expect(flags()).toBe('0000')
  unsubscribe()
})
