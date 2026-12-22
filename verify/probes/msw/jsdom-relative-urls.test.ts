import { afterAll, beforeAll, expect, it } from 'vitest'
import { http, HttpResponse } from 'msw/http'
import { setupServer } from 'msw/node'

const server = setupServer(http.get('/api/user', () => HttpResponse.json({ ok: true })))
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterAll(() => server.close())

it('resolves relative handler paths and relative fetch URLs against location in jsdom', async () => {
  expect(await (await fetch('/api/user')).json()).toEqual({ ok: true })
  expect(await (await fetch(location.origin + '/api/user')).json()).toEqual({ ok: true })
})
