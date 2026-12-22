import { afterAll, afterEach, beforeAll, expect, it, vi } from 'vitest'
import { http, HttpResponse } from 'msw/http'
import { setupServer } from 'msw/node'
import { delay } from 'msw/utils/delay'

const server = setupServer(
  http.post('/api/user', async ({ request }) => HttpResponse.json(await request.json())),
  http.get('/api/slow', async () => {
    await delay(5_000)
    return HttpResponse.json({ slow: true })
  })
)
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => {
  vi.useRealTimers()
})
afterAll(() => server.close())

const post = () => fetch('/api/user', { method: 'POST', body: JSON.stringify({ name: 'John' }) }).then((response) => response.json())
const realTimeout = setTimeout
const within = (promise: Promise<unknown>, ms: number) =>
  Promise.race([promise, new Promise((resolve) => realTimeout(() => resolve('hung'), ms))])

it('Vitest leaves queueMicrotask real by default, so bodies parse', async () => {
  const real = queueMicrotask
  vi.useFakeTimers()
  expect(queueMicrotask).toBe(real)
  expect(await within(post(), 2_000)).toEqual({ name: 'John' })
})

it('faking queueMicrotask hangs the request', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'queueMicrotask'] })
  expect(await within(post(), 1_000)).toBe('hung')
})

it('advancing right after fetch() releases the delayed response', { repeats: 20 }, async () => {
  vi.useFakeTimers()
  const response = fetch('/api/slow').then((result) => result.json())
  await vi.advanceTimersByTimeAsync(5_000)
  expect(await within(response, 1_000)).toEqual({ slow: true })
})

it('a delay() handler waits for the fake clock', async () => {
  vi.useFakeTimers()
  const response = fetch('/api/slow').then((result) => result.json())
  expect(await within(response, 300)).toBe('hung')
  await vi.advanceTimersByTimeAsync(5_000)
  expect(await within(response, 1_000)).toEqual({ slow: true })
})
