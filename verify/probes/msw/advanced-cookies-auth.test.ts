import { afterAll, beforeAll, expect, it } from 'vitest'
import { http, HttpResponse } from 'msw/http'
import { setupServer } from 'msw/node'

const server = setupServer(
  http.post('/api/login', () => HttpResponse.json({}, { headers: { 'Set-Cookie': 'session=abc123; Path=/' } })),
  http.get('/api/user', ({ cookies }) => HttpResponse.json(cookies))
)
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterAll(() => server.close())

it('does not carry a mocked Set-Cookie to the next request in Node or jsdom', async () => {
  const login = await fetch('/api/login', { method: 'POST' })
  expect(login.headers.getSetCookie()).toEqual(['session=abc123; Path=/'])
  expect(document.cookie).toBe('')
  expect(await (await fetch('/api/user')).json()).toEqual({})
})

it('ignores document.cookie, and parses an explicit Cookie header', async () => {
  document.cookie = 'theme=dark'
  expect(await (await fetch('/api/user', { credentials: 'include' })).json()).toEqual({})
  expect(await (await fetch('/api/user', { headers: { Cookie: 'session=abc123; theme=dark' } })).json()).toEqual({
    session: 'abc123',
    theme: 'dark',
  })
})
