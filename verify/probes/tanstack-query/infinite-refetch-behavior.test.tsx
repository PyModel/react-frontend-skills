import { expect, test } from 'vitest'
import { InfiniteQueryObserver, type InfiniteData } from '@tanstack/react-query'
import { newClient, wait } from './harness'

type Page = { items: number[]; nextCursor: number }

function feed() {
  let rows = [9, 8, 7, 6, 5, 4]
  const log: string[] = []
  const client = newClient({ staleTime: Infinity })
  // Cursor pagination: two rows after the row with id < cursor.
  const fetchPosts = async (cursor: number): Promise<Page> => {
    log.push('start ' + cursor)
    await wait(3)
    log.push('end ' + cursor)
    const items = rows.filter((id) => id < cursor).slice(0, 2)
    return { items, nextCursor: items.at(-1) ?? 0 }
  }
  const observer = new InfiniteQueryObserver(client, {
    queryKey: ['posts'],
    queryFn: ({ pageParam }) => fetchPosts(pageParam),
    initialPageParam: Number.MAX_SAFE_INTEGER,
    getNextPageParam: (last) => last.nextCursor,
  })
  return { client, observer, log, fetchPosts, add: (id: number) => { rows = [id, ...rows] } }
}
const ids = (data?: InfiniteData<Page>) => data?.pages.flatMap((page) => page.items)

test('a refetch requests every cached page, one after the other', async () => {
  const { observer, log } = feed()
  observer.subscribe(() => {})
  await wait(8)
  await observer.fetchNextPage()
  await observer.fetchNextPage()
  log.length = 0
  await observer.refetch()
  expect(log.map((entry) => entry.split(' ')[0])).toEqual(['start', 'end', 'start', 'end', 'start', 'end'])
})

test('replacing only page 1 with cursor pagination loses rows', async () => {
  const { client, observer, fetchPosts, add } = feed()
  observer.subscribe(() => {})
  await wait(8)
  await observer.fetchNextPage()
  add(10)
  const first = await fetchPosts(Number.MAX_SAFE_INTEGER)
  client.setQueryData<InfiniteData<Page, number>>(['posts'], (old) => old && { ...old, pages: [first, ...old.pages.slice(1)] })
  // Row 8 was pushed out of page 1 and page 2 still starts after it: it is lost.
  expect(ids(client.getQueryData(['posts']))).toEqual([10, 9, 7, 6])
})

test('keeping the first page and invalidating costs one request and stays consistent', async () => {
  const { client, observer, log, add } = feed()
  observer.subscribe(() => {})
  await wait(8)
  await observer.fetchNextPage()
  add(10)
  log.length = 0
  client.setQueryData<InfiniteData<Page, number>>(['posts'], (old) => old && { pages: old.pages.slice(0, 1), pageParams: old.pageParams.slice(0, 1) })
  await client.invalidateQueries({ queryKey: ['posts'] })
  expect(log).toHaveLength(2)
  await observer.fetchNextPage()
  expect(ids(client.getQueryData(['posts']))).toEqual([10, 9, 8, 7])
})

test('fetchNextPage during a background refetch cancels that refetch', async () => {
  const { observer, add } = feed()
  observer.subscribe(() => {})
  await wait(8)
  add(10)
  void observer.refetch()
  await wait(1)
  const result = await observer.fetchNextPage()
  expect(ids(result.data)).toEqual([9, 8, 7, 6])
})
