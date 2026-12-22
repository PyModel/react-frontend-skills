import { expect, test, vi } from 'vitest'
import * as React from 'react'
import { noop, queryOptions, QueryObserver, useQuery } from '@tanstack/react-query'
import { screen } from '@testing-library/react'
import { mount, newClient, wait, realClock } from './harness'

realClock()

test('with the default staleTime a finished prefetch is fetched again on mount; a shared staleTime prevents it', async () => {
  for (const [staleTime, expected] of [[0, 2], [60_000, 1]] as const) {
    const client = newClient()
    const queryFn = vi.fn(async () => 1)
    const graph = { queryKey: ['graph', 1], queryFn, staleTime }
    await client.query(graph).catch(noop)
    new QueryObserver(client, graph).subscribe(() => {})
    await wait(5)
    expect(queryFn).toHaveBeenCalledTimes(expected)
  }
})

test('mounting while the prefetch is in flight joins it', async () => {
  const client = newClient()
  const queryFn = vi.fn(async () => { await wait(5); return 1 })
  void client.query({ queryKey: ['graph', 1], queryFn }).catch(noop)
  new QueryObserver(client, { queryKey: ['graph', 1], queryFn }).subscribe(() => {})
  await wait(12)
  expect(queryFn).toHaveBeenCalledTimes(1)
})

test('a prefetch in queryFn starts before a lazy child has loaded', async () => {
  for (const prefetch of [true, false]) {
    const log: string[] = []
    const graph = queryOptions({ queryKey: ['graph'], staleTime: 60_000, queryFn: async () => { log.push('graph request'); await wait(5); return 'graph' } })
    const Graph = React.lazy(async () => {
      await wait(20)
      log.push('component loaded')
      return { default: () => <p>{useQuery(graph).data}</p> }
    })
    function Feed() {
      const { data } = useQuery({ queryKey: ['feed'], queryFn: async ({ client }) => { if (prefetch) void client.query(graph).catch(noop); return 1 } })
      return data ? <React.Suspense fallback="..."><Graph /></React.Suspense> : null
    }
    const view = mount(newClient(), <Feed />)
    await screen.findByText('graph')
    expect(log).toEqual(prefetch ? ['graph request', 'component loaded'] : ['component loaded', 'graph request'])
    view.unmount()
  }
})

test('a second hover within the staleTime sends no request', async () => {
  for (const [staleTime, expected] of [[0, 2], [60_000, 1]] as const) {
    const client = newClient()
    const queryFn = vi.fn(async () => 1)
    for (let hover = 0; hover < 2; hover++) await client.query({ queryKey: ['project', 1], queryFn, staleTime })
    expect(queryFn).toHaveBeenCalledTimes(expected)
  }
})
