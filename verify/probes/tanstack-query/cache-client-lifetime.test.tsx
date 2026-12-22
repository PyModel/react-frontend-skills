import * as React from 'react'
import { expect, test, vi } from 'vitest'
import { QueryClient, QueryClientProvider, useQuery, useQueryClient } from '@tanstack/react-query'
import { act, render, screen } from '@testing-library/react'
import './harness'
import { wait } from './harness'

const scenario = async (stable: boolean) => {
  const queryFn = vi.fn(async () => 'Ada')
  let client = new QueryClient()
  const Name = () => <p>{useQuery({ queryKey: ['u'], queryFn, staleTime: Infinity }).data ?? 'loading'}</p>
  function Home({ more }: { more: boolean }) {
    client = useQueryClient()
    return <><Name />{more && <Name />}</>
  }
  const shared = new QueryClient()
  const App = ({ more = false }) => <QueryClientProvider client={stable ? shared : new QueryClient()}><Home more={more} /></QueryClientProvider>
  const view = render(<App />)
  await screen.findByText('Ada')
  view.rerender(<App />)
  await act(async () => { await client.invalidateQueries({ queryKey: ['u'] }); await wait(2) })
  const afterInvalidation = queryFn.mock.calls.length
  view.rerender(<App more />)
  const afterSecondMount = document.body.textContent
  view.unmount()
  return { afterInvalidation, afterSecondMount }
}

test('after a re-render, invalidation misses mounted queries and new components start from an empty cache', async () => {
  expect(await scenario(false)).toEqual({ afterInvalidation: 1, afterSecondMount: 'Adaloading' })
  expect(await scenario(true)).toEqual({ afterInvalidation: 2, afterSecondMount: 'AdaAda' })
})
