import { expect, test, vi } from 'vitest'
import { infiniteQueryOptions, noop } from '@tanstack/react-query'
import { QueryClient } from '@tanstack/react-query'

const feed = (queryFn: (page: number) => Promise<number>) =>
  infiniteQueryOptions({ queryKey: ['feed'], queryFn: ({ pageParam }) => queryFn(pageParam), initialPageParam: 0, getNextPageParam: (last) => last + 1 })

test('pages preloads several pages; static returns the cache; the first call fetches one page', async () => {
  const client = new QueryClient()
  const queryFn = vi.fn(async (page: number) => page)
  expect((await client.infiniteQuery({ ...feed(queryFn), pages: 3 })).pages).toEqual([0, 1, 2])
  await client.infiniteQuery({ ...feed(queryFn), staleTime: 'static' })
  expect(queryFn).toHaveBeenCalledTimes(3)
  const empty = new QueryClient()
  expect((await empty.infiniteQuery(feed(queryFn))).pages).toEqual([0])
})

test('an imperative call does not retry and rejects unless the error is swallowed', async () => {
  const queryFn = vi.fn(async (): Promise<number> => { throw new Error('down') })
  await expect(new QueryClient().infiniteQuery(feed(queryFn))).rejects.toThrow('down')
  expect(queryFn).toHaveBeenCalledTimes(1)
  await expect(new QueryClient().infiniteQuery(feed(queryFn)).catch(noop)).resolves.toBeUndefined()
})
