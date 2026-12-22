import { act, fireEvent, render, screen } from '@testing-library/react'
import { useOptimistic, useState } from 'react'
import { expect, test } from 'vitest'

test('the optimistic item shows at once and disappears when the Action ends without a state update', async () => {
  let finish!: () => void
  function List() {
    const [todos] = useState(['a'])
    const [optimistic, add] = useOptimistic(todos, (state, todo: string) => [...state, todo])
    async function action() {
      add('b')
      await new Promise<void>((resolve) => (finish = resolve))
    }
    return (
      <form action={action}>
        <button>{optimistic.join()}</button>
      </form>
    )
  }
  render(<List />)
  await act(async () => fireEvent.click(screen.getByRole('button')))
  expect(screen.getByRole('button').textContent).toBe('a,b')
  await act(async () => finish())
  expect(screen.getByRole('button').textContent).toBe('a')
})
