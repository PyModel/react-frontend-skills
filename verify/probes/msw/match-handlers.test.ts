import { afterAll, afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest'
import { http, HttpResponse } from 'msw/http'
import { setupServer } from 'msw/node'
import { delay } from 'msw/utils/delay'

const server = setupServer()
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(() => {
  server.resetHandlers()
  vi.restoreAllMocks()
})
afterAll(() => server.close())
const get = async (url: string, init?: RequestInit) => (await fetch(url, init)).json()

it('the first matching handler wins within one list, and use() prepends', async () => {
  server.use(
    http.get('/user', () => HttpResponse.json('first')),
    http.get('/user', () => HttpResponse.json('last'))
  )
  expect(await get('/user')).toBe('first')
  server.use(http.get('/user', () => HttpResponse.json('override')))
  expect(await get('/user')).toBe('override')
})

it('a wildcard placed first shadows a specific handler; a handler without a response does not', async () => {
  server.use(
    http.all('*', async () => {
      await delay(1)
    }),
    http.get('/api/*', () => HttpResponse.json('fallback')),
    http.get('/api/user/:id', () => HttpResponse.json('specific'))
  )
  expect(await get('/api/user/1')).toBe('fallback')
})

it('params: single, multiple, optional and repeated', async () => {
  server.use(
    http.get('/api/org/:orgId/user/:userId', ({ params }) => HttpResponse.json(params)),
    http.get('/api/posts/:postId?', ({ params }) => HttpResponse.json(params)),
    http.get('/files/:path+', ({ params }) => HttpResponse.json(params))
  )
  expect(await get('/api/org/1/user/2')).toEqual({ orgId: '1', userId: '2' })
  expect(await get('/api/posts')).toEqual({})
  expect(await get('/api/posts/7')).toEqual({ postId: '7' })
  expect(await get('/files/a/b/c')).toEqual({ path: 'a/b/c' })
})

it('drops a query string from the handler path with a warning, so it matches every query', async () => {
  server.use(http.get('/api/users?page=2', ({ request }) => HttpResponse.json(new URL(request.url).search)))
  expect(console.warn).toHaveBeenCalledWith(expect.stringContaining('redundant usage of query parameters'))
  expect(await get('/api/users?page=1')).toBe('?page=1')
})

it('a RegExp path fills index-based params', async () => {
  server.use(http.get(/\/files\/(.+)\.pdf$/, ({ params }) => HttpResponse.json({ name: params[0] })))
  expect(await get('/files/report.pdf')).toEqual({ name: 'report' })
})

it('query parameters are absent from params', async () => {
  server.use(
    http.get('/api/items', ({ request, params }) =>
      HttpResponse.json({ params, tags: new URL(request.url).searchParams.getAll('tag') })
    )
  )
  expect(await get('/api/items?tag=red&tag=blue')).toEqual({ params: {}, tags: ['red', 'blue'] })
})

it('a predicate function decides the match, falls through on false, and can supply params', async () => {
  server.use(
    http.post(
      async ({ request }) => {
        if (new URL(request.url).pathname !== '/api/action') return false
        const body = await request.clone().json()
        return body.action === 'create'
      },
      async ({ request }) => HttpResponse.json({ handler: 'create', body: await request.json() })
    ),
    http.post('/api/action', () => HttpResponse.json({ handler: 'other' })),
    http.get(
      ({ request }) => ({ matches: request.headers.get('x-tenant') === 'a', params: { tenant: 'a' } }),
      ({ params }) => HttpResponse.json(params)
    )
  )
  const post = (action: string) => get('/api/action', { method: 'POST', body: JSON.stringify({ action }) })
  expect(await post('create')).toEqual({ handler: 'create', body: { action: 'create' } })
  expect(await post('delete')).toEqual({ handler: 'other' })
  expect(await get('/anything', { headers: { 'x-tenant': 'a' } })).toEqual({ tenant: 'a' })
})

it('a predicate that reads the body without a clone breaks the resolver', async () => {
  server.use(
    http.post(
      async ({ request }) => Boolean(await request.json()),
      async ({ request }) => HttpResponse.json(await request.json())
    )
  )
  expect((await fetch('/api/action', { method: 'POST', body: '{}' })).status).toBe(500)
})

it('http.all matches every method; http.get does not match POST', async () => {
  server.use(http.get('/api/only-get', () => HttpResponse.json('get')))
  await expect(fetch('/api/only-get', { method: 'POST' })).rejects.toThrow()
  server.use(http.all('/api/any', ({ request }) => HttpResponse.json(request.method)))
  expect(await get('/api/any', { method: 'DELETE' })).toBe('DELETE')
})
