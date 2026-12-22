import * as React from 'react'
import { expect, test } from 'vitest'
import { usePrefetchQuery, useQuery, useSuspenseQuery } from '@tanstack/react-query'
import { act, screen } from '@testing-library/react'
import { mount, newClient, wait, realClock } from './harness'

realClock()

test('a manual list that omits a rendered property leaves the UI stale', async () => {
  const client = newClient({ staleTime: Infinity })
  client.setQueryData(['u'], 'Ada')
  const Reader = ({ list }: { list?: ('error' | 'data')[] }) => (
    <p>{list ? 'manual' : 'tracked'} {useQuery({ queryKey: ['u'], queryFn: async () => 'Ada', notifyOnChangeProps: list }).data}</p>
  )
  mount(client, <><Reader /><Reader list={['error']} /></>)
  await act(async () => { client.setQueryData(['u'], 'Grace'); await wait(1) })
  screen.getByText('tracked Grace')
  screen.getByText('manual Ada')
})

test('usePrefetchQuery starts a request during render without subscribing the component', async () => {
  const log: string[] = []
  const query = (name: string) => ({ queryKey: [name], staleTime: Infinity, queryFn: async () => { log.push('start ' + name); await wait(5); log.push('end ' + name); return name } })
  let renders = 0
  function Layout() {
    renders++
    usePrefetchQuery(query('comments'))
    return <React.Suspense fallback="..."><Article /></React.Suspense>
  }
  const Article = () => <>{useSuspenseQuery(query('article')).data}<Comments /></>
  const Comments = () => <p>{useSuspenseQuery(query('comments')).data}</p>
  mount(newClient(), <Layout />)
  await screen.findByText('comments')
  expect(log.slice(0, 2)).toEqual(['start comments', 'start article'])
  expect(log).toHaveLength(4)
  expect(renders).toBe(1)
})
