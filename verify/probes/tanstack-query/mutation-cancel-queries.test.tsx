import { expect, test } from 'vitest'
import { QueryObserver } from '@tanstack/react-query'
import { newClient, wait } from './harness'

const race = async (cancel: boolean) => {
  const client = newClient({ staleTime: Infinity })
  client.setQueryData(['todos'], 'old')
  const observer = new QueryObserver(client, { queryKey: ['todos'], queryFn: async () => { await wait(5); return 'server snapshot' } })
  observer.subscribe(() => {})
  void observer.refetch()
  await wait(1)
  if (cancel) await client.cancelQueries({ queryKey: ['todos'] })
  client.setQueryData(['todos'], 'optimistic')
  await wait(15)
  return client.getQueryData(['todos'])
}

test('an in-flight refetch overwrites an optimistic write unless it is cancelled first', async () => {
  expect(await race(false)).toBe('server snapshot')
  expect(await race(true)).toBe('optimistic')
})
