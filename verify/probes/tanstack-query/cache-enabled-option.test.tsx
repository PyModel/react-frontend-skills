import { expect, test, vi } from 'vitest'
import { QueryObserver, skipToken } from '@tanstack/react-query'
import { newClient, wait } from './harness'

test('a disabled query without data is pending and idle, and isLoading is false', () => {
  const result = new QueryObserver(newClient(), { queryKey: ['a'], queryFn: async () => 1, enabled: false }).getCurrentResult()
  expect([result.status, result.fetchStatus, result.isLoading]).toEqual(['pending', 'idle', false])
})

test('refetch() runs an enabled: false query and rejects for skipToken', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  const disabled = new QueryObserver(newClient(), { queryKey: ['a'], queryFn: async () => 1, enabled: false })
  expect((await disabled.refetch()).data).toBe(1)
  const skipped = new QueryObserver(newClient(), { queryKey: ['a'], queryFn: skipToken })
  expect((await skipped.refetch()).error?.message).toContain('Missing queryFn')
})

test('invalidateQueries does not refetch a disabled query', async () => {
  for (const enabled of [true, false]) {
    const client = newClient({ staleTime: Infinity })
    client.setQueryData(['a'], 0)
    const queryFn = vi.fn(async () => 1)
    new QueryObserver(client, { queryKey: ['a'], queryFn, enabled }).subscribe(() => {})
    await client.invalidateQueries({ queryKey: ['a'] })
    await wait(2)
    expect(queryFn).toHaveBeenCalledTimes(enabled ? 1 : 0)
  }
})
