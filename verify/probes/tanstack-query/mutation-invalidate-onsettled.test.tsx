import { expect, test, vi } from 'vitest'
import { MutationObserver, QueryObserver } from '@tanstack/react-query'
import { newClient, wait } from './harness'

test('onSettled refetches after a rejected mutation, onSuccess does not', async () => {
  for (const [callback, expected] of [['onSettled', 2], ['onSuccess', 1]] as const) {
    const client = newClient({ staleTime: Infinity })
    const queryFn = vi.fn(async () => 1)
    new QueryObserver(client, { queryKey: ['todos'], queryFn }).subscribe(() => {})
    await wait(5)
    const mutation = new MutationObserver(client, {
      mutationFn: async () => { throw new Error('rejected') },
      [callback]: () => client.invalidateQueries({ queryKey: ['todos'] }),
    })
    await mutation.mutate().catch(() => {})
    expect(queryFn).toHaveBeenCalledTimes(expected)
  }
})

test('the mutation stays pending until a returned invalidation promise settles', async () => {
  const client = newClient({ staleTime: Infinity })
  new QueryObserver(client, { queryKey: ['todos'], queryFn: () => wait(10).then(() => 1) }).subscribe(() => {})
  await wait(15)
  for (const returned of [true, false]) {
    const mutation = new MutationObserver(client, {
      mutationFn: async () => 1,
      onSuccess: () => {
        const refetch = client.invalidateQueries({ queryKey: ['todos'] })
        return returned ? refetch : undefined
      },
    })
    mutation.subscribe(() => {})
    void mutation.mutate()
    await wait(4)
    expect(mutation.getCurrentResult().isPending).toBe(returned)
    await wait(15)
  }
})
