import { afterAll, afterEach, beforeAll, expect, it, vi } from 'vitest'
import type { DefaultBodyType, PathParams } from 'msw'
import { http, HttpResponse, type HttpResponseResolver } from 'msw/http'
import { setupServer } from 'msw/node'

const server = setupServer()
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())
const post = (body: unknown) => fetch('/api/user', { method: 'POST', body: JSON.stringify(body) })

it('request.body is a stream: spreading it adds nothing', async () => {
  server.use(http.post('/api/user', ({ request }) => HttpResponse.json({ id: '1', stream: request.body instanceof ReadableStream, ...request.body })))
  expect(await (await post({ name: 'John' })).json()).toEqual({ id: '1', stream: true })
})

it('the body can be read once', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  server.use(http.post('/api/user', async ({ request }) => {
    await request.json()
    return HttpResponse.json(await request.json())
  }))
  expect((await post({})).status).toBe(500)
  vi.restoreAllMocks()
})

it('the resolver gets one info object without a query property', async () => {
  let info: object = {}
  server.use(http.post('/api/user', (...args) => {
    expect(args).toHaveLength(1)
    info = args[0]
    return new HttpResponse(null, { status: 204 })
  }))
  await post({})
  expect(Object.keys(info).toSorted()).toEqual(['cookies', 'finalize', 'params', 'request', 'requestId'])
})

it('a higher-order resolver can answer by throwing a response', async () => {
  function withAuth<Params extends PathParams<keyof Params>, RequestBody extends DefaultBodyType, ResponseBody extends DefaultBodyType>(
    resolver: HttpResponseResolver<Params, RequestBody, ResponseBody>
  ): HttpResponseResolver<Params, RequestBody, ResponseBody> {
    return (info) => {
      if (!info.request.headers.get('Authorization')?.startsWith('Bearer ')) throw new HttpResponse(null, { status: 401 })
      return resolver(info)
    }
  }
  server.use(http.get('/api/cart', withAuth(() => HttpResponse.json({ items: [] }))))
  expect((await fetch('/api/cart')).status).toBe(401)
  expect(await (await fetch('/api/cart', { headers: { Authorization: 'Bearer t' } })).json()).toEqual({ items: [] })
})
