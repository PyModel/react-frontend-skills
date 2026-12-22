import * as React from 'react'
import { expect, test, vi } from 'vitest'
import { dehydrate, defaultShouldDehydrateQuery, HydrationBoundary, noop, QueryClient, useQuery } from '@tanstack/react-query'
import { screen } from '@testing-library/react'
import { mount, newClient, wait } from './harness'

test('hydrated data renders at once, and the default staleTime of 0 refetches it on mount', async () => {
  for (const [staleTime, requests] of [[0, 1], [60_000, 0]] as const) {
    const server = new QueryClient()
    await server.query({ queryKey: ['p'], queryFn: async () => 'Apollo' }).catch(noop)
    await wait(2)
    const clientFn = vi.fn(async () => 'Apollo')
    const seen: unknown[] = []
    const Details = () => { const { data } = useQuery({ queryKey: ['p'], queryFn: clientFn }); seen.push(data); return <p>{data}</p> }
    const view = mount(newClient({ staleTime }), <HydrationBoundary state={dehydrate(server)}><Details /></HydrationBoundary>)
    screen.getByText('Apollo')
    expect(seen[0]).toBe('Apollo')
    await wait(5)
    expect(clientFn).toHaveBeenCalledTimes(requests)
    view.unmount()
  }
})

test('a failed or pending prefetch is not dehydrated by default', async () => {
  const server = new QueryClient()
  await server.query({ queryKey: ['failed'], queryFn: async () => { throw new Error('down') } }).catch(noop)
  void server.query({ queryKey: ['pending'], queryFn: () => wait(5).then(() => 1) }).catch(noop)
  expect(dehydrate(server).queries).toHaveLength(0)
  const withPending = dehydrate(server, { shouldDehydrateQuery: (query) => defaultShouldDehydrateQuery(query) || query.state.status === 'pending' })
  expect(withPending.queries.map((query) => query.queryKey)).toEqual([['pending']])
})
