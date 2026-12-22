import * as React from 'react'
import { expect, test } from 'vitest'
import { useQuery } from '@tanstack/react-query'
import { screen } from '@testing-library/react'
import { mount, newClient, wait } from './harness'

const run = async (prefetch: boolean) => {
  const log: string[] = []
  const query = (name: string) => ({ queryKey: [name], staleTime: 60_000, queryFn: async () => { log.push('start ' + name); await wait(10); log.push('end ' + name); return name } })
  function Article() {
    const { data } = useQuery(query('article'))
    useQuery({ ...query('comments'), notifyOnChangeProps: [], enabled: prefetch })
    return data ? <Comments /> : null
  }
  const Comments = () => <p>{useQuery(query('comments')).data}</p>
  const view = mount(newClient(), <Article />)
  await screen.findByText('comments')
  view.unmount()
  return log
}

test('a child query waits for the parent to render it; a query in the parent starts at once', async () => {
  expect(await run(false)).toEqual(['start article', 'end article', 'start comments', 'end comments'])
  expect((await run(true)).slice(0, 2)).toEqual(['start article', 'start comments'])
  expect(await run(true)).toHaveLength(4)
})

test('without a staleTime the child fetches the prefetched data again when it mounts', async () => {
  for (const [staleTime, expected] of [[0, 2], [60_000, 1]] as const) {
    let requests = 0
    const comments = { queryKey: ['comments'], staleTime, queryFn: async () => { requests++; return 'comments' } }
    const Comments = () => <p>{useQuery(comments).data}</p>
    function Article() {
      const { data } = useQuery({ queryKey: ['article'], queryFn: async () => { await wait(10); return 1 } })
      useQuery({ ...comments, notifyOnChangeProps: [] })
      return data ? <Comments /> : null
    }
    const view = mount(newClient(), <Article />)
    await screen.findByText('comments')
    await wait(5)
    expect(requests).toBe(expected)
    view.unmount()
  }
})
