import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

afterEach(() => {
  vi.useRealTimers()
  cleanup()
})

const rejects = async () => {
  throw new Error('Name required')
}
const resolves = async () => ({ name: 'Bob' })

it('unawaited rejects, right message', () => {
  expect(rejects()).rejects.toThrow('Name required')
})
it('unreturned promise with a failing assertion', () => {
  resolves().then((user) => {
    expect(user.name).toBe('Alice')
  })
})
it('try/catch without a throw', async () => {
  try {
    await resolves()
  } catch (error) {
    expect((error as Error).message).toContain('nope')
  }
})
it('rejects on a promise that resolves', async () => {
  await expect(resolves()).rejects.toThrow('nope')
})

describe('concurrent', () => {
  it.concurrent('file snapshot, global expect', async () => {
    await new Promise((resolve) => setTimeout(resolve, 5))
    expect('first').toMatchSnapshot()
  })
  it.concurrent('file snapshot, context expect', async ({ expect }) => {
    await Promise.resolve()
    expect('second').toMatchSnapshot()
  })
  it.concurrent('assertions(1), global expect', async () => {
    expect.assertions(1)
    await new Promise((resolve) => setTimeout(resolve, 5))
    expect(1).toBe(1)
  })
  it.concurrent('assertions(2), global expect', async () => {
    expect.assertions(2)
    await Promise.resolve()
    expect(1).toBe(1)
    expect(1).toBe(1)
  })
  it.concurrent('assertions(1), context expect', async ({ expect }) => {
    expect.assertions(1)
    await new Promise((resolve) => setTimeout(resolve, 5))
    expect(1).toBe(1)
  })
})

function Counter() {
  const [count, setCount] = useState(0)
  return <button onClick={() => setCount(count + 1)}>Count: {count}</button>
}
it('user.click without await', () => {
  render(<Counter />)
  userEvent.click(screen.getByRole('button'))
  expect(screen.getByText('Count: 1')).toBeDefined()
})
it('user.click with await', async () => {
  render(<Counter />)
  await userEvent.setup().click(screen.getByRole('button'))
  expect(screen.getByText('Count: 1')).toBeDefined()
})
it('user.click under fake timers without advanceTimers', async () => {
  vi.useFakeTimers()
  render(<Counter />)
  await userEvent.setup().click(screen.getByRole('button'))
  expect(screen.getByText('Count: 1')).toBeDefined()
})
it('user.click under fake timers with advanceTimers', async () => {
  vi.useFakeTimers()
  render(<Counter />)
  await userEvent.setup({ advanceTimers: vi.advanceTimersByTime }).click(screen.getByRole('button'))
  expect(screen.getByText('Count: 1')).toBeDefined()
})
it('user.click with shouldAdvanceTime', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  render(<Counter />)
  await userEvent.setup({ advanceTimers: vi.advanceTimersByTime }).click(screen.getByRole('button'))
  expect(screen.getByText('Count: 1')).toBeDefined()
})
it('user.click with shouldAdvanceTime only', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  render(<Counter />)
  await userEvent.setup().click(screen.getByRole('button'))
  expect(screen.getByText('Count: 1')).toBeDefined()
})
it('poll result after the timeout', async () => {
  await expect.poll(() => new Promise((resolve) => setTimeout(resolve, 200, 'done')), { timeout: 100 }).toBe('done')
})
