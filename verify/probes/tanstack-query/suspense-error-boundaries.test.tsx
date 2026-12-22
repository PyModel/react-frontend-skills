import * as React from 'react'
import { expect, test, vi } from 'vitest'
import { QueryErrorResetBoundary, useSuspenseQuery } from '@tanstack/react-query'
import { act, screen } from '@testing-library/react'
import { Boundary, mount, newClient, wait } from './harness'

const setup = (withReset: boolean) => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  let calls = 0
  const queryFn = async () => {
    calls++
    if (calls === 1) throw new Error('down')
    return 'Ada'
  }
  const Profile = () => <p>{useSuspenseQuery({ queryKey: ['u'], queryFn, gcTime: 60_000 }).data}</p>
  mount(newClient(), (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <Boundary onReset={withReset ? reset : undefined}>
          <React.Suspense fallback="..."><Profile /></React.Suspense>
        </Boundary>
      )}
    </QueryErrorResetBoundary>
  ))
  return () => calls
}

test('resetting only the error boundary rethrows the cached error without a request', async () => {
  const calls = setup(false)
  const button = await screen.findByText('retry: down')
  await act(async () => { button.click(); await wait(10) })
  screen.getByText('retry: down')
  expect(calls()).toBe(1)
})

test('QueryErrorResetBoundary reset lets the query fetch again', async () => {
  const calls = setup(true)
  const button = await screen.findByText('retry: down')
  await act(async () => { button.click(); await wait(10) })
  await screen.findByText('Ada')
  expect(calls()).toBe(2)
})

test('queryClient.clear() drops every other query and mutation too', () => {
  const client = newClient()
  client.setQueryData(['unrelated'], 1)
  client.clear()
  expect(client.getQueryData(['unrelated'])).toBeUndefined()
})
