import * as React from 'react'
import { expect, test, vi } from 'vitest'
import { useQuery } from '@tanstack/react-query'
import { act, screen } from '@testing-library/react'
import { mount, newClient } from './harness'

const count = async (stable: boolean) => {
  const run = vi.fn((todos: number[]) => todos.length)
  let rerender: () => void = () => {}
  function Todos() {
    const [, tick] = React.useReducer((n: number) => n + 1, 0)
    rerender = tick
    const { data } = useQuery({ queryKey: ['t'], queryFn: async () => [1, 2], staleTime: Infinity, select: stable ? run : (todos) => run(todos) })
    return <p>{data} todos</p>
  }
  const view = mount(newClient(), <Todos />)
  await screen.findByText('2 todos')
  run.mockClear()
  for (let i = 0; i < 3; i++) act(() => rerender())
  view.unmount()
  return run.mock.calls.length
}

test('an inline select runs again on every render, a stable one does not', async () => {
  expect(await count(true)).toBe(0)
  expect(await count(false)).toBeGreaterThanOrEqual(3)
})
