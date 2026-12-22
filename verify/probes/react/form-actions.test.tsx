import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useFormStatus } from 'react-dom'
import { renderToString } from 'react-dom/server'
import { ErrorBoundary } from 'react-error-boundary'
import { afterEach, expect, test, vi } from 'vitest'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})
const submit = () => act(async () => void fireEvent.click(screen.getByRole('button')))

test('a client function action needs JavaScript', () => {
  expect(renderToString(<form action={() => {}} />)).toContain('javascript:throw')
})

test('React resets uncontrolled fields after the action succeeds', async () => {
  render(<form action={async () => {}}><input name="q" /><button>go</button></form>)
  const input = screen.getByRole<HTMLInputElement>('textbox')
  fireEvent.change(input, { target: { value: 'text' } })
  await submit()
  expect(input.value).toBe('')
})

test('an action that throws reaches the error boundary', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  const fail = async () => {
    throw new Error('down')
  }
  render(<ErrorBoundary fallback={<p>failed</p>}><form action={fail}><button>go</button></form></ErrorBoundary>)
  await submit()
  expect(screen.getByText('failed')).toBeTruthy()
})

test('useFormStatus reports the parent form only: a child sees pending, the form component does not', async () => {
  const Child = () => <i data-testid="child">{String(useFormStatus().pending)}</i>
  function Form() {
    const own = useFormStatus().pending
    return <form action={() => new Promise<void>(() => {})}><i data-testid="own">{String(own)}</i><Child /><button>go</button></form>
  }
  render(<Form />)
  await submit()
  expect(screen.getByTestId('child').textContent).toBe('true')
  expect(screen.getByTestId('own').textContent).toBe('false')
})

test('useFormStatus gives the submitted data; its method says "get" for a function action', async () => {
  const Status = () => {
    const { pending, data, method } = useFormStatus()
    return pending ? <i role="status">{String(data.get('email'))} {method}</i> : null
  }
  render(<form action={() => new Promise<void>(() => {})}><input name="email" defaultValue="a@b.c" /><Status /><button>go</button></form>)
  await submit()
  expect(screen.getByRole('status').textContent).toBe('a@b.c get')
})
