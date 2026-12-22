import { buildSchema, graphql as executeGraphql } from 'graphql'
import { afterAll, afterEach, beforeAll, expect, it, vi } from 'vitest'
import { getResponse, type RequestHandler } from 'msw'
import { graphql } from 'msw/graphql'
import { http, HttpResponse } from 'msw/http'
import { setupServer } from 'msw/node'
import { bypass } from 'msw/utils/bypass'

const server = setupServer()
const api = graphql.link('/graphql')
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())
const send = async (body: unknown, url = '/graphql') =>
  (await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })).json()
const GET_USER = 'query GetUser($id: ID!) { user(id: $id) { id firstName } }'

it('a link scopes same-named operations to their endpoint', async () => {
  const other = graphql.link('https://other.test/graphql')
  server.use(
    api.query('GetUser', ({ variables }) => HttpResponse.json({ data: { user: { id: variables.id } } })),
    other.query('GetUser', () => HttpResponse.json({ errors: [{ message: 'other' }] }))
  )
  expect(await send({ query: GET_USER, variables: { id: '9' } })).toEqual({ data: { user: { id: '9' } } })
  expect(await send({ query: GET_USER }, 'https://other.test/graphql')).toEqual({ errors: [{ message: 'other' }] })
})

it('operation() resolves against a schema, reports schema errors, and yields to an earlier named handler', async () => {
  const schema = buildSchema('type User { id: ID! firstName: String! } type Query { user(id: ID!): User }')
  const users = [{ id: '1', firstName: 'John' }]
  const catchAll = api.operation(async ({ query, variables }) =>
    HttpResponse.json(
      await executeGraphql({
        schema,
        source: query,
        variableValues: variables,
        rootValue: { user: ({ id }: { id: string }) => users.find((user) => user.id === id) },
      })
    )
  )
  server.use(catchAll)
  expect(await send({ query: GET_USER, variables: { id: '1' } })).toEqual({ data: { user: { id: '1', firstName: 'John' } } })
  expect((await send({ query: 'query Bad { nope }' })).errors[0].message).toMatch(/Cannot query field/)
  server.use(api.query('GetUser', () => HttpResponse.json({ data: { user: null } })))
  expect(await send({ query: GET_USER, variables: { id: '1' } })).toEqual({ data: { user: null } })
})

it('a named handler does not match a batch; the batch handler does', async () => {
  const handlers: RequestHandler[] = [
    api.query('GetUser', () => HttpResponse.json({ data: { user: { id: '1' } } })),
    api.query('GetPosts', () => HttpResponse.json({ data: { posts: [] } })),
  ]
  const batch = [{ query: GET_USER }, { query: 'query GetPosts { posts { id } }' }]
  server.use(...handlers)
  vi.spyOn(console, 'error').mockImplementation(() => {})
  await expect(send(batch)).rejects.toThrow()
  vi.restoreAllMocks()
  server.use(
    http.post('/graphql', async ({ request }) => {
      const payload = await request.clone().json()
      if (!Array.isArray(payload)) return
      const results = await Promise.all(
        payload.map(async (operation) => {
          const operationRequest = new Request(request, { body: JSON.stringify(operation) })
          const response = (await getResponse(handlers, operationRequest)) ?? (await fetch(bypass(operationRequest)))
          return response.json()
        })
      )
      return HttpResponse.json(results)
    })
  )
  expect(await send(batch)).toEqual([{ data: { user: { id: '1' } } }, { data: { posts: [] } }])
  expect(await send(batch[0])).toEqual({ data: { user: { id: '1' } } })
})
