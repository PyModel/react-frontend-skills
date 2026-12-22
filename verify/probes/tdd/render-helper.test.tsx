import { QueryClient, QueryClientProvider, useQueryClient } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { expect, test, vi } from 'vitest'

const Child = ({ id }: { id: string }) => {
  useQueryClient()
  return <p>{id}</p>
}

test('org-test-utilities, test-clear-request-cache: rerender keeps a provider that is the wrapper, and loses a nested one', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  const nested = (ui: ReactElement) => render(<QueryClientProvider client={new QueryClient()}>{ui}</QueryClientProvider>)
  const client = new QueryClient()
  const wrapped = (ui: ReactElement) => render(ui, { wrapper: ({ children }) => <QueryClientProvider client={client}>{children}</QueryClientProvider> })

  expect(() => nested(<Child id="1" />).rerender(<Child id="2" />)).toThrow('No QueryClient set')
  const view = wrapped(<Child id="1" />)
  view.rerender(<Child id="2" />)
  expect(view.container.textContent).toBe('2')
})
