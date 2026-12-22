import * as React from 'react'
import { expect, test, vi } from 'vitest'
import { InfiniteQueryObserver, useInfiniteQuery } from '@tanstack/react-query'
import { act } from '@testing-library/react'
import { mount, newClient, wait } from './harness'

test('a stable select returns the same flat array until the data changes', async () => {
  const select = (data: { pages: { items: number[] }[] }) => data.pages.flatMap((page) => page.items)
  const observer = new InfiniteQueryObserver(newClient(), {
    queryKey: ['posts'],
    queryFn: async ({ pageParam }) => ({ items: [pageParam] }),
    initialPageParam: 0,
    getNextPageParam: (_last, pages) => pages.length,
    select,
  })
  observer.subscribe(() => {})
  await wait(5)
  await observer.fetchNextPage()
  const flat = observer.getCurrentResult().data
  expect(flat).toEqual([0, 1])
  await observer.refetch()
  expect(observer.getCurrentResult().data).toBe(flat)
})

test('an effect that loads the next page repeats a failing request until it checks isFetchNextPageError', async () => {
  const run = async (guarded: boolean) => {
    const queryFn = vi.fn(async ({ pageParam }: { pageParam: number }) => {
      await wait(2)
      if (pageParam > 0) throw new Error('down')
      return pageParam
    })
    function List() {
      const { data, fetchNextPage, hasNextPage, isFetching, isFetchNextPageError } = useInfiniteQuery({
        queryKey: ['posts'], queryFn, initialPageParam: 0, getNextPageParam: (last: number) => last + 1,
      })
      const stop = guarded && isFetchNextPageError
      React.useEffect(() => {
        if (hasNextPage && !isFetching && !stop) void fetchNextPage()
      }, [hasNextPage, isFetching, stop, fetchNextPage])
      return <p>{data?.pages.length}</p>
    }
    const view = mount(newClient(), <List />)
    if (guarded) await act(() => wait(80))
    else await vi.waitFor(() => expect(queryFn.mock.calls.length).toBeGreaterThan(4), { timeout: 3000 })
    view.unmount()
    return queryFn.mock.calls.length
  }
  expect(await run(true)).toBe(2)
  await run(false) // Waits until more than four requests went out
})

test('after a failed page, fetchNextPage from a button loads it and clears the error flag', async () => {
  let fail = true
  const observer = new InfiniteQueryObserver(newClient(), {
    queryKey: ['posts'],
    queryFn: async ({ pageParam }) => { if (pageParam === 1 && fail) throw new Error('down'); return pageParam },
    initialPageParam: 0,
    getNextPageParam: (last) => last + 1,
  })
  observer.subscribe(() => {})
  await wait(5)
  expect((await observer.fetchNextPage()).isFetchNextPageError).toBe(true)
  fail = false
  const result = await observer.fetchNextPage()
  expect([result.isFetchNextPageError, result.data?.pages]).toEqual([false, [0, 1]])
})
