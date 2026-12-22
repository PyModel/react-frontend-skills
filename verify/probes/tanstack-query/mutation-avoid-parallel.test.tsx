import { expect, test } from 'vitest'
import { useState } from 'react'
import { act, fireEvent, render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MutationObserver, QueryClientProvider, useMutation } from '@tanstack/react-query'
import { useDebouncedCallback } from 'use-debounce'
import { mount, newClient, wait } from './harness'

const run = async (scope?: { id: string }) => {
  const client = newClient()
  let server = ''
  const save = (title: string, latency: number) =>
    new MutationObserver(client, { scope, mutationFn: async () => { await wait(latency); server = title } }).mutate()
  await Promise.all([save('Hel', 20), save('Hello', 2)])
  return server
}

test('parallel writes can finish out of order; a shared scope.id runs them in submission order', async () => {
  expect(await run()).toBe('Hel')
  expect(await run({ id: 'todo:1' })).toBe('Hello')
})

type Todo = { id: number; title: string }

test('typing sends one mutation per keystroke with the text so far; a value that nobody updates would reset the input', async () => {
  const user = userEvent.setup()
  for (const [prop, expected] of [['defaultValue', ['H', 'He', 'Hel']], ['value', ['H', 'e', 'l']]] as const) {
    const sent: string[] = []
    function Item({ todo }: { todo: Todo }) {
      const mutation = useMutation({ mutationFn: async (next: Todo) => { sent.push(next.title) } })
      return <input {...{ [prop]: todo.title }} onChange={(e) => mutation.mutate({ ...todo, title: e.target.value })} />
    }
    const view = mount(newClient(), <Item todo={{ id: 1, title: '' }} />)
    await user.type(view.container.querySelector('input')!, 'Hel')
    await act(() => wait(5))
    expect(sent).toEqual(expected)
    view.unmount()
  }
})

const editThen = async (flushOnExit: boolean, leave: 'unmount' | 'next todo' | 'next todo with key') => {
  const sent: Todo[] = []
  function Item({ todo }: { todo: Todo }) {
    const [title, setTitle] = useState(todo.title)
    const mutation = useMutation({ mutationFn: async (next: Todo) => { sent.push(next) } })
    const save = useDebouncedCallback((next: string) => mutation.mutate({ ...todo, title: next }), 20, { flushOnExit })
    return <input value={title} onChange={(e) => { setTitle(e.target.value); save(e.target.value) }} />
  }
  const client = newClient()
  const page = (todo?: Todo) => <QueryClientProvider client={client}>{todo && <Item key={leave === 'next todo' ? undefined : todo.id} todo={todo} />}</QueryClientProvider>
  const view = render(page({ id: 1, title: 'A' }))
  fireEvent.change(view.container.querySelector('input')!, { target: { value: 'A2' } })
  view.rerender(page(leave === 'unmount' ? undefined : { id: 2, title: 'B' }))
  await act(() => wait(40))
  return sent
}

test('flushOnExit saves the last edit on unmount', async () => {
  expect(await editThen(true, 'unmount')).toEqual([{ id: 1, title: 'A2' }])
  expect(await editThen(false, 'unmount')).toEqual([])
})

test('without a key, a pending edit of one todo is saved to the next todo', async () => {
  expect(await editThen(true, 'next todo')).toEqual([{ id: 2, title: 'A2' }])
  expect(await editThen(true, 'next todo with key')).toEqual([{ id: 1, title: 'A2' }])
})
