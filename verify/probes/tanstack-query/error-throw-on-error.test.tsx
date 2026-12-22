import * as React from 'react'
import { expect, test, vi } from 'vitest'
import { useQuery, useSuspenseQuery } from '@tanstack/react-query'
import { act, screen, waitFor } from '@testing-library/react'
import { Boundary, mount, newClient, wait, realClock } from './harness'

realClock()

test('throwOnError does not cover the pending state: data is undefined on the first render', async () => {
  const seen: unknown[] = []
  function Profile() {
    const { data } = useQuery({ queryKey: ['a'], queryFn: async () => 'Ada', throwOnError: true })
    seen.push(data)
    return <p>{data}</p>
  }
  mount(newClient(), <Boundary><Profile /></Boundary>)
  await screen.findByText('Ada')
  expect(seen[0]).toBeUndefined()
})

test('after a failed background refetch, throwOnError: true replaces good data; the data check and useSuspenseQuery keep it', async () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => {})
  let fail = false
  const queryFn = async () => {
    await wait(2)
    if (fail) throw new Error('down')
    return 'Ada'
  }
  const Always = () => <p>always {useQuery({ queryKey: ['x'], queryFn, throwOnError: true }).data}</p>
  const NoData = () => (
    <p>guarded {useQuery({ queryKey: ['x'], queryFn, throwOnError: (_e, query) => query.state.data === undefined }).data}</p>
  )
  const Suspending = () => <p>suspense {useSuspenseQuery({ queryKey: ['x'], queryFn }).data}</p>
  const client = newClient()
  mount(client, (
    <React.Suspense fallback="...">
      <Boundary><Always /></Boundary>
      <Boundary><NoData /></Boundary>
      <Boundary><Suspending /></Boundary>
    </React.Suspense>
  ))
  await screen.findByText('suspense Ada')
  fail = true
  await act(async () => {
    await client.invalidateQueries({ queryKey: ['x'] })
    await wait(5)
  })
  await screen.findByText('retry: down')
  expect(screen.queryByText('always Ada')).toBeNull()
  screen.getByText('guarded Ada')
  screen.getByText('suspense Ada')
  error.mockRestore()
})
