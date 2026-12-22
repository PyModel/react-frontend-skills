import * as React from 'react'
import { expect, test } from 'vitest'
import { useQuery } from '@tanstack/react-query'
import { act, screen } from '@testing-library/react'
import { mount, newClient, wait } from './harness'

test('after a failed background refetch, an error check before the data check hides good data', async () => {
  let fail = false
  const options = { queryKey: ['u'], queryFn: async () => { if (fail) throw new Error('down'); return 'Ada' } }
  const ErrorFirst = () => {
    const { data, isPending, isError } = useQuery(options)
    return <p>error first: {isPending ? 'loading' : isError ? 'error' : data}</p>
  }
  const DataFirst = () => {
    const { data, error } = useQuery(options)
    return <p>data first: {data ? data + (error ? ' (refresh failed)' : '') : error ? 'error' : 'loading'}</p>
  }
  const client = newClient()
  mount(client, <><ErrorFirst /><DataFirst /></>)
  await screen.findByText('data first: Ada')
  fail = true
  await act(async () => { await client.invalidateQueries({ queryKey: ['u'] }); await wait(2) })
  screen.getByText('error first: error')
  screen.getByText('data first: Ada (refresh failed)')
})
