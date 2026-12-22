import { act } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { MutationObserver, useMutation } from '@tanstack/react-query'
import { mount, newClient, wait } from './harness'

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

test('in onSettled the mutation itself still counts, so isMutating is 1 only for the last one', async () => {
  const client = newClient()
  const seen: number[] = []
  const save = (ms: number) =>
    new MutationObserver(client, {
      mutationKey: ['todos'],
      mutationFn: () => wait(ms),
      onSettled: () => { seen.push(client.isMutating({ mutationKey: ['todos'] })) },
    }).mutate()
  await Promise.all([save(5), save(15)])
  expect(seen).toEqual([2, 1])
})

test('variables show the new value while the mutation is pending, and the old one after an error', async () => {
  const onError = vi.fn()
  function Item({ title }: { title: string }) {
    const mutation = useMutation({ mutationFn: async (_title: string) => { await wait(5); throw new Error('rejected') }, onError })
    return <button onClick={() => mutation.mutate('new')}>{mutation.isPending ? mutation.variables : title}</button>
  }
  const view = mount(newClient(), <Item title="old" />)
  const button = view.container.querySelector('button')!
  await act(async () => { button.click(); await wait(1) })
  expect(button.textContent).toBe('new')
  await act(() => wait(15))
  expect(button.textContent).toBe('old')
  expect(onError).toHaveBeenCalledTimes(1)
})
