// @vitest-environment node
import { afterAll, afterEach, beforeAll, expect, it } from 'vitest'
import { graphql } from 'msw/graphql'
import { setupServer } from 'msw/node'

const server = setupServer()
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())
const api = graphql.link('https://api.example.com/graphql')

function subscribe(query: string, variables: Record<string, unknown> = {}) {
  return new Promise<Array<Record<string, unknown>>>((resolve, reject) => {
    const socket = new WebSocket('wss://api.example.com/graphql', 'graphql-transport-ws')
    const messages: Array<Record<string, unknown>> = []
    socket.onerror = () => reject(new Error('socket error'))
    socket.onopen = () => socket.send(JSON.stringify({ type: 'connection_init' }))
    socket.onmessage = ({ data }) => {
      const message = JSON.parse(data)
      if (message.type === 'connection_ack') {
        socket.send(JSON.stringify({ id: '1', type: 'subscribe', payload: { query, variables } }))
        return
      }
      messages.push(message)
      if (message.type === 'complete' || message.type === 'error') resolve(messages)
    }
  })
}
const QUERY = 'subscription OnCommentAdded($postId: ID!) { commentAdded(postId: $postId) { text } }'

it('publish() sends a payload and complete() ends the subscription', async () => {
  server.use(
    api.subscription('OnCommentAdded', ({ subscription }) => {
      subscription.publish({ data: { commentAdded: { postId: subscription.variables.postId, text: 'Hello' } } })
      subscription.complete()
    })
  )
  expect(await subscribe(QUERY, { postId: '7' })).toEqual([
    { id: '1', type: 'next', payload: { data: { commentAdded: { postId: '7', text: 'Hello' } } } },
    { id: '1', type: 'complete' },
  ])
})

it('from() publishes each value of an iterable and does not complete by itself', async () => {
  async function* comments() {
    yield { commentAdded: { text: 'First' } }
    yield { commentAdded: { text: 'Second' } }
  }
  server.use(
    api.subscription('OnCommentAdded', async ({ subscription }) => {
      // @ts-expect-error the generator function itself is not iterable
      await expect(subscription.from(comments)).rejects.toThrow(/not async iterable/)
      await subscription.from(comments())
      await new Promise((resolve) => setTimeout(resolve, 50))
      subscription.complete()
    })
  )
  expect(await subscribe(QUERY)).toEqual([
    { id: '1', type: 'next', payload: { data: { commentAdded: { text: 'First' } } } },
    { id: '1', type: 'next', payload: { data: { commentAdded: { text: 'Second' } } } },
    { id: '1', type: 'complete' },
  ])
})

it('error() ends the subscription with errors', async () => {
  server.use(api.subscription('OnCommentAdded', ({ subscription }) => subscription.error([{ message: 'Unprocessable entry' }])))
  expect(await subscribe(QUERY)).toEqual([{ id: '1', type: 'error', payload: [{ message: 'Unprocessable entry' }] }])
})
