import { expect, test } from 'vitest'
import { InfiniteQueryObserver } from '@tanstack/react-query'
import { newClient, wait } from './harness'

test('maxPages bounds the cached pages and the refetch, and evicted pages come back with fetchPreviousPage', async () => {
  let requests = 0
  const observer = new InfiniteQueryObserver(newClient({ staleTime: Infinity }), {
    queryKey: ['posts'],
    queryFn: async ({ pageParam }) => { requests++; return pageParam },
    initialPageParam: 0,
    getPreviousPageParam: (first) => (first > 0 ? first - 1 : undefined),
    getNextPageParam: (last) => last + 1,
    maxPages: 3,
  })
  observer.subscribe(() => {})
  await wait(5)
  for (let i = 0; i < 5; i++) await observer.fetchNextPage()
  expect(observer.getCurrentResult().data?.pages).toEqual([3, 4, 5])
  requests = 0
  await observer.refetch()
  expect(requests).toBe(3)
  await observer.fetchPreviousPage()
  expect(observer.getCurrentResult().data?.pages).toEqual([2, 3, 4])
})

test('without getPreviousPageParam the evicted pages are unreachable', async () => {
  const observer = new InfiniteQueryObserver(newClient({ staleTime: Infinity }), {
    queryKey: ['posts'],
    queryFn: async ({ pageParam }) => pageParam,
    initialPageParam: 0,
    getNextPageParam: (last) => last + 1,
    maxPages: 2,
  })
  observer.subscribe(() => {})
  await wait(5)
  for (let i = 0; i < 3; i++) await observer.fetchNextPage()
  expect(observer.getCurrentResult().hasPreviousPage).toBe(false)
  await observer.fetchPreviousPage()
  expect(observer.getCurrentResult().data?.pages).toEqual([2, 3])
})
