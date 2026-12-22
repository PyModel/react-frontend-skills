import { expect, test, vi } from 'vitest'
import { newClient } from './harness'

class ApiError extends Error {
  constructor(public status: number) {
    super(String(status))
  }
}
const attempts = async (status: number, retry: (count: number, error: Error) => boolean) => {
  const queryFn = vi.fn(async () => { throw new ApiError(status) })
  await newClient().query({ queryKey: ['a'], queryFn, retry, retryDelay: 0 }).catch(() => {})
  return queryFn.mock.calls.length
}

test('a blanket 4xx check also gives up on 408 and 429', async () => {
  const blanket = (count: number, error: Error) =>
    error instanceof ApiError && error.status >= 400 && error.status < 500 ? false : count < 3
  expect(await attempts(429, blanket)).toBe(1)
  const transient = new Set([408, 429])
  const fixed = (count: number, error: Error) =>
    error instanceof ApiError && error.status < 500 && !transient.has(error.status) ? false : count < 3
  expect(await attempts(429, fixed)).toBe(4)
  expect(await attempts(404, fixed)).toBe(1)
  expect(await attempts(503, fixed)).toBe(4)
})
