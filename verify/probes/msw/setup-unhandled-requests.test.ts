// @vitest-environment node
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { afterAll, afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest'
import { HttpNetworkFrame } from 'msw/experimental'
import { http } from 'msw/http'
import { setupServer } from 'msw/node'
import { passthrough } from 'msw/utils/passthrough'
import { isCommonAssetRequest } from 'msw/utils/is-common-asset-request'

const real = createServer((_, response) => response.end('real network'))
let origin = ''
const server = setupServer()
beforeAll(async () => {
  await new Promise<void>((resolve) => real.listen(0, resolve))
  origin = `http://localhost:${(real.address() as AddressInfo).port}`
})
beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(() => {
  server.close()
  vi.restoreAllMocks()
})
afterAll(() => {
  real.close()
})

it('warns and performs the request by default', async () => {
  server.listen()
  expect(await (await fetch(origin + '/user')).text()).toBe('real network')
  expect(console.warn).toHaveBeenCalledOnce()
})

it("rejects the request with 'error', except for common assets", async () => {
  server.listen({ onUnhandledFrame: 'error' })
  await expect(fetch(origin + '/user')).rejects.toThrow()
  for (const path of ['/logo.svg', '/data/users.json', '/a.txt', '/a.xml', '/a.csv']) {
    expect(await (await fetch(origin + path)).text()).toBe('real network')
  }
  expect(console.error).toHaveBeenCalledOnce() // only for /user
})

it('defaults.error() in a callback only prints; the request still reaches the network', async () => {
  server.listen({
    onUnhandledFrame({ defaults }) {
      defaults.error()
    },
  })
  expect(await (await fetch(origin + '/user')).text()).toBe('real network')
  await vi.waitFor(() => expect(console.error).toHaveBeenCalled())
})

it('throwing in the callback turns the request into a 500 response; asset requests reach the callback', async () => {
  const assets: string[] = []
  server.listen({
    onUnhandledFrame({ frame }) {
      if (frame instanceof HttpNetworkFrame && isCommonAssetRequest(frame.data.request)) {
        assets.push(new URL(frame.data.request.url).pathname)
        return
      }
      throw new Error('Unhandled network frame')
    },
  })
  const response = await fetch(origin + '/user')
  expect([response.status, response.statusText]).toEqual([500, 'Unhandled Exception'])
  expect(await (await fetch(origin + '/logo.svg')).text()).toBe('real network')
  expect(assets).toEqual(['/logo.svg'])
})

it("a passthrough() handler exempts one URL from 'error'", async () => {
  server.listen({ onUnhandledFrame: 'error' })
  server.use(http.get('*/static/*', () => passthrough()))
  expect(await (await fetch(origin + '/static/config')).text()).toBe('real network')
  await expect(fetch(origin + '/user')).rejects.toThrow()
})

it('listen() throws when the server already listens', () => {
  server.listen()
  expect(() => server.listen()).toThrow(/already listening/)
})
