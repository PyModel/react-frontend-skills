// @vitest-environment node
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { afterAll, afterEach, beforeAll, expect, it, vi } from 'vitest'
import { http, HttpResponse } from 'msw/http'
import { setupServer } from 'msw/node'
import { bypass } from 'msw/utils/bypass'
import { passthrough } from 'msw/utils/passthrough'

const hits: string[] = []
const real = createServer((request, response) => {
  hits.push(request.url!)
  if (request.url === '/fails') response.statusCode = 401
  response.setHeader('content-type', 'application/json')
  response.end(JSON.stringify({ real: true }))
})
let origin = ''
const server = setupServer()
beforeAll(async () => {
  await new Promise<void>((resolve) => real.listen(0, resolve))
  origin = `http://localhost:${(real.address() as AddressInfo).port}`
  server.listen({ onUnhandledFrame: 'bypass' })
})
afterEach(() => {
  server.resetHandlers()
  server.events.removeAllListeners()
  hits.length = 0
})
afterAll(() => {
  server.close()
  real.close()
})
const NAMES = ['request:start', 'request:match', 'request:unhandled', 'request:end', 'response:mocked', 'response:bypass', 'unhandledException'] as const
function record() {
  const seen: string[] = []
  for (const name of NAMES) server.events.on(name, () => void seen.push(name))
  return seen
}
const settle = () => new Promise((resolve) => setTimeout(resolve, 30))

it('emits the documented events for mocked, unhandled and throwing handlers', async () => {
  const seen = record()
  server.events.on('request:match', ({ handler }) => void seen.push(handler.info.header))
  server.use(http.get(origin + '/mocked', () => HttpResponse.json({})))
  await fetch(origin + '/mocked')
  await settle()
  expect(seen.toSorted()).toEqual([`GET ${origin}/mocked`, 'request:end', 'request:match', 'request:start', 'response:mocked'])
  seen.length = 0
  await fetch(origin + '/unhandled')
  await settle()
  expect(seen.toSorted()).toEqual(['request:end', 'request:start', 'request:unhandled', 'response:bypass'])
  seen.length = 0
  server.use(http.get(origin + '/throws', () => { throw new Error('boom') }))
  expect((await fetch(origin + '/throws')).status).toBe(500)
  await settle()
  expect(seen).toEqual(['request:start', 'unhandledException', 'response:mocked'])
})

it('a resolver that never settles leaves only request:start', async () => {
  const seen = record()
  server.use(http.get(origin + '/hangs', () => new Promise<never>(() => {})))
  void fetch(origin + '/hangs').catch(() => {})
  await settle()
  expect(seen).toEqual(['request:start'])
})

it('response listeners share one response, separate from the one the app reads', async () => {
  const reads: string[] = []
  const read = async (response: Response) => void reads.push(await response.text().catch(() => 'already read'))
  server.events.on('response:mocked', ({ response }) => read(response))
  server.events.on('response:mocked', ({ response }) => read(response))
  server.use(http.get(origin + '/shared', () => HttpResponse.text('body')))
  expect(await (await fetch(origin + '/shared')).text()).toBe('body')
  await settle()
  expect(reads.toSorted()).toEqual(['already read', 'body'])
})

it('a handler that returns nothing is reported as matched, then bypassed', async () => {
  const seen = record()
  server.use(http.get(origin + '/nothing', () => {}))
  await fetch(origin + '/nothing')
  await settle()
  expect(seen.toSorted()).toEqual(['request:end', 'request:match', 'request:start', 'response:bypass'])
})

it('listeners survive resetHandlers() and pile up', async () => {
  const listener = vi.fn()
  for (let i = 0; i < 3; i++) {
    server.events.on('request:start', () => listener())
    server.resetHandlers()
  }
  await fetch(origin + '/a')
  expect(listener).toHaveBeenCalledTimes(3)
})

it('removeListener() and removeAllListeners(name) detach listeners', async () => {
  const listener = vi.fn()
  server.events.on('request:start', listener)
  server.events.removeListener('request:start', listener)
  await fetch(origin + '/a')
  expect(listener).not.toHaveBeenCalled()
  server.events.on('request:start', listener)
  server.events.removeAllListeners('request:start')
  await fetch(origin + '/a')
  expect(listener).not.toHaveBeenCalled()
})

it('bypass() performs a second, real request; passthrough() lets the original one through', async () => {
  server.use(
    http.get(origin + '/patched', async ({ request }) => {
      const response = await fetch(bypass(request))
      return HttpResponse.json({ ...(await response.json()), mock: true })
    }),
    http.get(origin + '/through', () => passthrough())
  )
  expect(await (await fetch(origin + '/patched')).json()).toEqual({ real: true, mock: true })
  expect(await (await fetch(origin + '/through')).json()).toEqual({ real: true })
  expect(hits).toEqual(['/patched', '/through'])
})

it('patching a failed real response hides its status unless the handler returns it', async () => {
  const patch = (keepErrors: boolean) =>
    http.get(origin + '/fails', async ({ request }) => {
      const response = await fetch(bypass(request))
      if (keepErrors && !response.ok) return response
      return HttpResponse.json({ ...(await response.json()), mock: true })
    })
  server.use(patch(false))
  expect((await fetch(origin + '/fails')).status).toBe(200)
  server.use(patch(true))
  expect((await fetch(origin + '/fails')).status).toBe(401)
})

it('a plain fetch inside its own handler re-enters that handler', async () => {
  let calls = 0
  server.use(
    http.get(origin + '/loop', async () => {
      if (++calls === 5) return HttpResponse.json({ stopped: true })
      return fetch(origin + '/loop')
    })
  )
  await fetch(origin + '/loop')
  expect(calls).toBe(5)
  expect(hits).toEqual([])
})
