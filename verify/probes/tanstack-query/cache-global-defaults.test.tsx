import * as React from 'react'
import { afterEach, expect, test, vi } from 'vitest'
import { focusManager, onlineManager, QueryClient, useQuery } from '@tanstack/react-query'
import { act, waitFor } from '@testing-library/react'
import { mount, newClient, wait } from './harness'

afterEach(() => {
  focusManager.setFocused(undefined)
  onlineManager.setOnline(true)
})

async function fetchesAfterFocus(refetchOnWindowFocus: boolean | 'always', staleTime: number) {
  const queryFn = vi.fn(async () => 1)
  function Reader() {
    return <p>{useQuery({ queryKey: ['a'], queryFn }).data}</p>
  }
  const view = mount(newClient({ refetchOnWindowFocus, refetchOnReconnect: refetchOnWindowFocus, staleTime }), <Reader />)
  await waitFor(() => expect(queryFn).toHaveBeenCalledTimes(1))
  await wait(5)
  await act(async () => {
    focusManager.setFocused(false)
    focusManager.setFocused(true)
    await wait(10)
  })
  const afterFocus = queryFn.mock.calls.length
  await act(async () => {
    onlineManager.setOnline(false)
    onlineManager.setOnline(true)
    await wait(10)
  })
  view.unmount()
  return [afterFocus, queryFn.mock.calls.length]
}

test("'always' refetches data that is still fresh; true refetches only stale data", async () => {
  expect(await fetchesAfterFocus('always', 60_000)).toEqual([2, 3])
  expect(await fetchesAfterFocus(true, 60_000)).toEqual([1, 1])
  expect(await fetchesAfterFocus(true, 0)).toEqual([2, 3])
})

test('mutations do not retry by default', async () => {
  const client = new QueryClient()
  const mutationFn = vi.fn(async () => {
    throw new Error('no')
  })
  await client.getMutationCache().build(client, { mutationFn }).execute(undefined).catch(() => {})
  expect(mutationFn).toHaveBeenCalledTimes(1)
})
