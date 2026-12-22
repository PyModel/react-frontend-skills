// @vitest-environment node
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { afterAll, afterEach, beforeAll, expect, it, vi } from 'vitest'
import { http, HttpResponse } from 'msw/http'
import { setupServer } from 'msw/node'

let hits = 0
const real = createServer((_, response) => {
  hits++
  response.end('real')
})
let origin = ''
const server = setupServer(http.post('*/api/user', async ({ request }) => HttpResponse.json(await request.json())))
beforeAll(async () => {
  await new Promise<void>((resolve) => real.listen(0, resolve))
  origin = `http://localhost:${(real.address() as AddressInfo).port}`
  server.listen({ onUnhandledFrame: 'error' })
})
afterEach(() => {
  server.resetHandlers()
  server.events.removeAllListeners()
  vi.restoreAllMocks()
  hits = 0
})
afterAll(() => {
  server.close()
  real.close()
})
const post = () => fetch(origin + '/api/user', { method: 'POST', body: JSON.stringify({ name: 'John' }) })

it('a handler that reads the body without a clone breaks the next handler', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  server.use(http.all('*', async ({ request }) => void (await request.text())))
  expect((await post()).status).toBe(500)
})

it('an event listener can log a clone of the body', async () => {
  const bodies: string[] = []
  server.events.on('request:start', async ({ request }) => void bodies.push(await request.clone().text()))
  expect(await (await post()).json()).toEqual({ name: 'John' })
  expect(bodies).toEqual(['{"name":"John"}'])
})

it('an event listener leaves onUnhandledFrame "error" active', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  server.events.on('request:start', () => {})
  await expect(fetch(origin + '/unhandled')).rejects.toThrow()
  expect(hits).toBe(0)
})

it('a catch-all handler without a response turns it off, and the request leaves', async () => {
  server.use(http.all('*', () => {}))
  expect(await (await fetch(origin + '/unhandled')).text()).toBe('real')
  expect(hits).toBe(1)
})
