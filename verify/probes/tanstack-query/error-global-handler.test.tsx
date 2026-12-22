import { expect, test, vi } from 'vitest'
import { MutationCache, MutationObserver, QueryCache, QueryClient, QueryObserver } from '@tanstack/react-query'
import { wait } from './harness'

test('QueryCache.onError runs once per failed fetch, however many components observe the query', async () => {
  const onError = vi.fn()
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } }, queryCache: new QueryCache({ onError }) })
  const options = { queryKey: ['a'], queryFn: async () => { throw new Error('down') }, meta: { silent: true } }
  new QueryObserver(client, options).subscribe(() => {})
  new QueryObserver(client, options).subscribe(() => {})
  await wait(5)
  expect(onError).toHaveBeenCalledTimes(1)
  expect(onError.mock.calls[0][1].meta).toEqual({ silent: true })
})

test('MutationCache.onError receives (error, variables, onMutateResult, mutation, context)', async () => {
  const onError = vi.fn()
  const client = new QueryClient({ mutationCache: new MutationCache({ onError }) })
  await new MutationObserver(client, { mutationFn: async (_id: number) => { throw new Error('no') }, onMutate: () => 'snapshot', meta: { a: 1 } }).mutate(7).catch(() => {})
  const [error, variables, onMutateResult, mutation, context] = onError.mock.calls[0]
  expect([error.message, variables, onMutateResult, mutation.meta, context.client]).toEqual(['no', 7, 'snapshot', { a: 1 }, client])
})

test('QueryCache.onError waits for the last retry', async () => {
  const onError = vi.fn()
  const queryFn = vi.fn(async () => { throw new Error('down') })
  const client = new QueryClient({ defaultOptions: { queries: { retry: 2, retryDelay: 1 } }, queryCache: new QueryCache({ onError }) })
  await new QueryObserver(client, { queryKey: ['a'], queryFn }).refetch()
  expect([queryFn.mock.calls.length, onError.mock.calls.length]).toEqual([3, 1])
})
