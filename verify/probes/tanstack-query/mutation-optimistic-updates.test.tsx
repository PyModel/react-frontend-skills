import { expect, test } from 'vitest'
import { MutationObserver } from '@tanstack/react-query'
import { newClient } from './harness'

test('without a rollback the failed write stays in the cache; onError receives the onMutate result', async () => {
  for (const [rollback, expected] of [[false, 'optimistic'], [true, 'old']] as const) {
    const client = newClient()
    client.setQueryData(['todos'], 'old')
    await new MutationObserver(client, {
      mutationFn: async () => { throw new Error('rejected') },
      onMutate: (_variables: void, context) => {
        const previous = context.client.getQueryData(['todos'])
        context.client.setQueryData(['todos'], 'optimistic')
        return { previous }
      },
      onError: (_error, _variables, onMutateResult, context) => {
        if (rollback) context.client.setQueryData(['todos'], onMutateResult?.previous)
      },
    }).mutate().catch(() => {})
    expect(client.getQueryData(['todos'])).toBe(expected)
  }
})

test('an updater that maps over an empty cache throws; returning undefined leaves the cache alone', () => {
  const client = newClient()
  expect(() => client.setQueryData<number[]>(['none'], (old) => old!.map((n) => n))).toThrow(TypeError)
  client.setQueryData<number[]>(['none'], (old) => old?.map((n) => n))
  expect(client.getQueryState(['none'])).toBeUndefined()
})
