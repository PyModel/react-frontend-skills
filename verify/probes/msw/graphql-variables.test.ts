import { afterAll, beforeAll, expect, it } from 'vitest'
import { graphql } from 'msw/graphql'
import { HttpResponse } from 'msw/http'
import { setupServer } from 'msw/node'

const server = setupServer()
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterAll(() => server.close())
const api = graphql.link('/graphql')

it('variables hold only what the client sent, not the defaults declared by the operation', async () => {
  let seen: unknown
  server.use(
    api.query('GetUsers', ({ variables }) => {
      seen = variables
      return HttpResponse.json({ data: {} })
    })
  )
  await fetch('/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: 'query GetUsers($first: Int = 10) { users(first: $first) { id } }', variables: {} }),
  })
  expect(seen).toEqual({})
})

it('operation() receives queries and mutations', async () => {
  const seen: string[] = []
  server.use(
    api.operation(({ operationName }) => {
      seen.push(operationName ?? '')
      return HttpResponse.json({ data: {} })
    })
  )
  for (const query of ['query A { a }', 'mutation B { b }'])
    await fetch('/graphql', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query }) })
  expect(seen).toEqual(['A', 'B'])
})

it('the first generic types the response body', () => {
  // @ts-expect-error age is not part of the query type
  api.query<{ user: { name: string } }>('GetUser', () => HttpResponse.json({ data: { user: { age: 1 } } }))
})
