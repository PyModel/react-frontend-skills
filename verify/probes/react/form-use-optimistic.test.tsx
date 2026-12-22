import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useOptimistic, useState } from 'react'
import { ErrorBoundary } from 'react-error-boundary'
import { afterEach, expect, test, vi } from 'vitest'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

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

test('a failed Action replaces the list with the error boundary unless it catches the error', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  const addTodo = async (_title: string): Promise<void> => { throw new Error('down') }
  function List({ catches }: { catches: boolean }) {
    const [error, setError] = useState('')
    const [optimistic, add] = useOptimistic(['a'], (state, todo: string) => [...state, todo])
    async function action(data: FormData) {
      const title = String(data.get('title'))
      setError('')
      add(title)
      if (!catches) return addTodo(title)
      try {
        await addTodo(title)
      } catch {
        setError(`Could not add "${title}"`)
      }
    }
    return <form action={action}><input name="title" defaultValue="b" /><button>add</button><p>{optimistic.join()}</p><i role="alert">{error}</i></form>
  }
  const view = render(<ErrorBoundary fallback="boundary"><List catches={false} /></ErrorBoundary>)
  await act(async () => fireEvent.click(screen.getByRole('button')))
  expect(view.container.textContent).toBe('boundary')
  view.unmount()
  render(<ErrorBoundary fallback="boundary"><List catches /></ErrorBoundary>)
  await act(async () => fireEvent.click(screen.getByRole('button')))
  expect(screen.getByText('a')).toBeTruthy()
  expect(screen.getByRole('alert').textContent).toBe('Could not add "b"')
})
