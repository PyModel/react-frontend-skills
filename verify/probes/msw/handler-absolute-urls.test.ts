// @vitest-environment node
import { afterAll, beforeAll, expect, it } from 'vitest'
import { http, HttpResponse } from 'msw/http'
import { setupServer } from 'msw/node'

const server = setupServer()
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterAll(() => server.close())

it('keeps a relative path relative when there is no location, so it never matches', async () => {
  expect(typeof location).toBe('undefined')
  server.use(http.get('/api/user', () => HttpResponse.json({ from: 'relative' })))
  await expect(fetch('http://localhost:3999/api/user')).rejects.toThrow()
})

it('matches an absolute URL and an any-origin pattern', async () => {
  server.use(http.get('http://localhost:3999/api/user', () => HttpResponse.json({ from: 'absolute' })))
  expect(await (await fetch('http://localhost:3999/api/user')).json()).toEqual({ from: 'absolute' })
  server.resetHandlers(http.get('*/api/user', () => HttpResponse.json({ from: 'any-origin' })))
  expect(await (await fetch('https://other.test/api/user')).json()).toEqual({ from: 'any-origin' })
})
