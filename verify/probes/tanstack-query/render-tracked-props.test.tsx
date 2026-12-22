import * as React from 'react'
import { expect, test } from 'vitest'
import { useQuery } from '@tanstack/react-query'
import { act, screen } from '@testing-library/react'
import { mount, newClient, wait } from './harness'

const refetchRenders = async (useRead: () => React.ReactNode) => {
  const client = newClient({ staleTime: Infinity })
  let renders = 0
  const Reader = () => { renders++; return <p>{useRead()}</p> }
  const view = mount(client, <Reader />)
  await screen.findByText('Ada')
  const before = renders
  await act(async () => { await client.invalidateQueries({ queryKey: ['u'] }); await wait(2) })
  view.unmount()
  return renders - before
}
const options = { queryKey: ['u'], queryFn: async () => { await wait(2); return 'Ada' } }

test('a refetch that returns equal data renders only readers of the changed properties', async () => {
  expect(await refetchRenders(() => { const { data } = useQuery(options); return data })).toBe(0)
  expect(await refetchRenders(() => { const { data, isFetching } = useQuery(options); void isFetching; return data })).toBe(2)
  expect(await refetchRenders(() => { const { data, ...rest } = useQuery(options); void rest; return data })).toBeGreaterThan(0)
  expect(await refetchRenders(() => useQuery({ ...options, notifyOnChangeProps: 'all' }).data)).toBeGreaterThan(0)
})
