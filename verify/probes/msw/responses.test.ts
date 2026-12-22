import { afterAll, afterEach, beforeAll, expect, it, vi } from 'vitest'
import { http, HttpResponse } from 'msw/http'
import { setupServer } from 'msw/node'
import { sse } from 'msw/sse'
import { delay } from 'msw/utils/delay'

const server = setupServer()
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

it('static helpers set the content type', () => {
  const type = (response: Response) => response.headers.get('content-type')
  expect(type(HttpResponse.json({}))).toBe('application/json')
  expect(type(HttpResponse.text('a'))).toBe('text/plain')
  expect(type(HttpResponse.xml('<a/>'))).toBe('text/xml')
  expect(type(HttpResponse.html('<p/>'))).toBe('text/html')
  expect(type(HttpResponse.arrayBuffer(new ArrayBuffer(8)))).toBe('application/octet-stream')
  expect(type(new HttpResponse(JSON.stringify({})))).toBe('text/plain;charset=UTF-8')
  expect(new HttpResponse('Error occurred').status).toBe(200)
})

it('error() rejects fetch with a TypeError; a 500 resolves', async () => {
  server.use(http.get('/network', () => HttpResponse.error()), http.get('/server', () => new HttpResponse(null, { status: 500 })))
  await expect(fetch('/network')).rejects.toThrow(TypeError)
  expect((await fetch('/server')).ok).toBe(false)
})

it('once handlers answer one request each, in list order, then the next handler answers', async () => {
  const status = (value: string) => () => HttpResponse.json(value)
  server.use(
    http.get('/order', status('pending'), { once: true }),
    http.get('/order', status('processing'), { once: true }),
    http.get('/order', status('completed'))
  )
  const seen = []
  for (let i = 0; i < 4; i++) seen.push(await (await fetch('/order')).json())
  expect(seen).toEqual(['pending', 'processing', 'completed', 'completed'])
})

it('a generator resolver yields one response per request and repeats the returned one; reset restarts it', async () => {
  const order = http.get('/order', function* () {
    yield HttpResponse.json('pending')
    yield HttpResponse.json('processing')
    return HttpResponse.json('completed')
  })
  server.resetHandlers(order)
  const seen = []
  for (let i = 0; i < 4; i++) seen.push(await (await fetch('/order')).json())
  expect(seen).toEqual(['pending', 'processing', 'completed', 'completed'])
  server.resetHandlers()
  expect(await (await fetch('/order')).json()).toBe('pending')
})

it('a generator has one position for every id of its path', async () => {
  server.use(
    http.get('/order/:id', function* () {
      yield HttpResponse.json('pending')
      return HttpResponse.json('completed')
    })
  )
  expect(await (await fetch('/order/1')).json()).toBe('pending')
  expect(await (await fetch('/order/2')).json()).toBe('completed')
})

it('delay(): real mode is 5 ms in Node, infinite never answers', async () => {
  const spy = vi.spyOn(globalThis, 'setTimeout')
  const durations = () => spy.mock.calls.map(([, ms]) => ms).filter((ms) => ms === 5 || ms === 2147483647)
  await delay()
  await delay('real')
  void delay('infinite')
  expect(durations()).toEqual([5, 5, 2147483647])
  spy.mockRestore()
})

it('streams chunks separately', async () => {
  server.use(
    http.post('/chat', () => {
      const stream = new ReadableStream({
        async start(controller) {
          for (const chunk of ['Hello', ' world']) {
            controller.enqueue(new TextEncoder().encode(chunk))
            await delay(20)
          }
          controller.close()
        },
      })
      return new HttpResponse(stream, { headers: { 'Content-Type': 'text/plain' } })
    })
  )
  const response = await fetch('/chat', { method: 'POST' })
  const reader = response.body!.getReader()
  const chunks: string[] = []
  for (let part = await reader.read(); !part.done; part = await reader.read()) chunks.push(new TextDecoder().decode(part.value))
  expect(chunks).toEqual(['Hello', ' world'])
})

it('sse() throws where EventSource does not exist, such as Node and jsdom', () => {
  expect(typeof EventSource).toBe('undefined')
  expect(() => sse('/events', () => {})).toThrow(/EventSource API is not supported/)
})
