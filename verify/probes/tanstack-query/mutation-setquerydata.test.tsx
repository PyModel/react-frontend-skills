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

test('patching every list keeps a completed todo in the active list; invalidating the lists removes it', async () => {
  type Todo = { id: string; title: string; completed: boolean }
  for (const [patch, expected] of [[true, ['1']], [false, []]] as const) {
    const client = newClient({ staleTime: Infinity })
    let server: Todo[] = [{ id: '1', title: 'a', completed: false }]
    const activeKey = ['todos', 'list', { status: 'active' }]
    new QueryObserver(client, { queryKey: activeKey, queryFn: async () => server.filter((todo) => !todo.completed) }).subscribe(() => {})
    await wait(5)
    const updated = { ...server[0], completed: true }
    server = [updated]
    if (patch) client.setQueriesData<Todo[]>({ queryKey: ['todos', 'list'] }, (old) => old?.map((todo) => (todo.id === updated.id ? updated : todo)))
    else await client.invalidateQueries({ queryKey: ['todos', 'list'] })
    expect(client.getQueryData<Todo[]>(activeKey)?.map(({ id }) => id)).toEqual(expected)
  }
})
