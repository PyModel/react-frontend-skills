// @vitest-environment node
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { afterAll, afterEach, beforeAll, expect, it, vi } from 'vitest'
import { http, HttpResponse } from 'msw/http'
import { setupServer } from 'msw/node'

const real = createServer((_, response) => response.end('real network'))
let url = ''
const server = setupServer()
beforeAll(async () => {
  await new Promise<void>((resolve) => real.listen(0, resolve))
  url = `http://localhost:${(real.address() as AddressInfo).port}/api/user`
  server.listen({ onUnhandledFrame: 'error' })
})
afterEach(() => server.resetHandlers())
afterAll(() => {
  server.close()
  real.close()
})

it('falls through to the next matching handler', async () => {
  server.use(
    http.get(url, () => {
      HttpResponse.text('never returned')
    }),
    http.get(url, () => HttpResponse.text('second'))
  )
  expect(await (await fetch(url)).text()).toBe('second')
})

it('reaches the real network without an unhandled-frame error when no later handler answers', async () => {
  const unhandled = vi.fn()
  server.events.on('request:unhandled', unhandled)
  server.use(
    http.get(url, () => {
      HttpResponse.text('never returned')
    })
  )
  expect(await (await fetch(url)).text()).toBe('real network')
  expect(unhandled).not.toHaveBeenCalled()
  server.events.removeAllListeners()
})

it('accepts a thrown Response', async () => {
  server.use(
    http.get(url, () => {
      throw HttpResponse.text('thrown', { status: 418 })
    })
  )
  expect((await fetch(url)).status).toBe(418)
})
