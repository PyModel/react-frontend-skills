import { expect, test, vi } from 'vitest'
import { QueryObserver } from '@tanstack/react-query'
import { newClient, wait } from './harness'

test('setQueryData updates readers without a request, invalidateQueries sends one', async () => {
  const client = newClient({ staleTime: Infinity })
  const queryFn = vi.fn(async () => 'old')
  const observer = new QueryObserver(client, { queryKey: ['u'], queryFn })
  observer.subscribe(() => {})
  await wait(5)
  client.setQueryData(['u'], 'new')
  expect(observer.getCurrentResult().data).toBe('new')
  expect(queryFn).toHaveBeenCalledTimes(1)
  await client.invalidateQueries({ queryKey: ['u'] })
  expect(queryFn).toHaveBeenCalledTimes(2)
})

test('mutating the cached value in place notifies no reader of data', async () => {
  const client = newClient({ staleTime: Infinity })
  client.setQueryData<{ id: number; done: boolean }[]>(['t'], [{ id: 1, done: false }])
  const observer = new QueryObserver<{ id: number; done: boolean }[]>(client, { queryKey: ['t'], enabled: false, notifyOnChangeProps: ['data'] })
  const listener = vi.fn()
  observer.subscribe(listener)
  client.setQueryData<{ id: number; done: boolean }[]>(['t'], (old) => { old![0].done = true; return old })
  await wait(2)
  expect(listener).not.toHaveBeenCalled()
  client.setQueryData<{ id: number; done: boolean }[]>(['t'], (old) => old?.map((todo) => ({ ...todo, done: false })))
  await wait(2)
  expect(listener).toHaveBeenCalledTimes(1)
})
