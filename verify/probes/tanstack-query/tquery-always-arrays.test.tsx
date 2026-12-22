import { act, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { hashKey, partialMatchKey, useQuery } from '@tanstack/react-query'
import { mount, newClient } from './harness'

test('a string key is not converted to an array, so array filters never match it', async () => {
  const client = newClient()
  const key = 'currentUser' as unknown as readonly unknown[]
  client.setQueryData(key, 1)
  expect(hashKey(key)).toBe('"currentUser"')
  expect(hashKey(['currentUser'])).toBe('["currentUser"]')
  expect(partialMatchKey(key, ['currentUser'])).toBe(false)
  await client.invalidateQueries({ queryKey: ['currentUser'] })
  expect(client.getQueryState(key)?.isInvalidated).toBe(false)
  client.setQueryData(['currentUser'], 1)
  await client.invalidateQueries({ queryKey: ['currentUser'] })
  expect(client.getQueryState(['currentUser'])?.isInvalidated).toBe(true)
})

test('useQuery runs with a string key, logs an error in development, and an array filter misses the entry', async () => {
  for (const [queryKey, logged, invalidated] of [['currentUser' as unknown as string[], true, false], [['currentUser'], false, true]] as const) {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const client = newClient()
    const Name = () => <p>{useQuery({ queryKey, queryFn: async () => 'Ada', staleTime: Infinity }).data}</p>
    const view = mount(client, <Name />)
    await screen.findByText('Ada')
    expect(error.mock.calls.some(([message]) => String(message).includes('queryKey needs to be an Array'))).toBe(logged)
    error.mockRestore()
    await act(() => client.invalidateQueries({ queryKey: ['currentUser'], refetchType: 'none' }))
    expect(client.getQueryState(queryKey)?.isInvalidated).toBe(invalidated)
    view.unmount()
  }
})
