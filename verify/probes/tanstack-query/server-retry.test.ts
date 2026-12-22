// @vitest-environment node
import { expect, test, vi } from 'vitest'
import { environmentManager, QueryClient, type DefaultOptions } from '@tanstack/react-query'

const attempts = async (queries: DefaultOptions['queries']) => {
  const queryFn = vi.fn(async () => { throw new Error('down') })
  const client = new QueryClient({ defaultOptions: { queries: { retryDelay: 0, ...queries } } })
  await client.query({ queryKey: ['a'], queryFn }).catch(() => {})
  return queryFn.mock.calls.length
}

test('the server does not retry by default, and a global retry applies there too', async () => {
  expect(environmentManager.isServer()).toBe(true)
  expect(await attempts({})).toBe(1)
  expect(await attempts({ retry: 1 })).toBe(2)
  expect(await attempts({ retry: (count) => count < 3 })).toBe(4)
  expect(await attempts({ retry: (count) => typeof window !== 'undefined' && count < 3 })).toBe(1)
  expect(await attempts({ retry: typeof window === 'undefined' ? 0 : 2 })).toBe(1)
})
