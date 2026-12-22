import * as React from 'react'
import { expect, test, vi } from 'vitest'
import { useQuery } from '@tanstack/react-query'
import { waitFor } from '@testing-library/react'
import { mount, newClient, wait } from './harness'

const active = { status: 'active' }

test('without exact, a filter object also matches keys with more properties or segments; siblings never match', () => {
  const client = newClient()
  const keys = [
    ['users', 'list', active],
    ['users', 'list', { status: 'active', page: 2 }],
    ['users', 'list', active, 'extra'],
    ['users', 'list'],
    ['users', 'list', { status: 'inactive' }],
  ]
  keys.forEach((queryKey) => client.setQueryData(queryKey, 1))
  const matched = (exact: boolean) =>
    client.getQueryCache().findAll({ queryKey: ['users', 'list', active], exact }).map((query) => query.queryKey)
  expect(matched(false)).toEqual(keys.slice(0, 3))
  expect(matched(true)).toEqual(keys.slice(0, 1))
})

test('invalidateQueries() refetches active queries and only marks inactive ones stale', async () => {
  const client = newClient({ staleTime: Infinity })
  const mountedFn = vi.fn(async () => 1)
  const inactiveFn = vi.fn(async () => 1)
  await client.query({ queryKey: ['inactive'], queryFn: inactiveFn })
  function Mounted() {
    return <p>{useQuery({ queryKey: ['mounted'], queryFn: mountedFn }).data}</p>
  }
  mount(client, <Mounted />)
  await waitFor(() => expect(mountedFn).toHaveBeenCalledTimes(1))
  await wait(5)
  await client.invalidateQueries()
  expect(mountedFn).toHaveBeenCalledTimes(2)
  expect(inactiveFn).toHaveBeenCalledTimes(1)
  expect(client.getQueryState(['inactive'])?.isInvalidated).toBe(true)
})
