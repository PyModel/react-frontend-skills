// @vitest-environment node
import type { AddressInfo } from 'node:net'
import { WebSocketServer } from 'ws'
import { afterAll, afterEach, beforeAll, expect, it, vi } from 'vitest'
import { setupServer } from 'msw/node'
import { ws } from 'msw/ws'

const received: string[] = []
const real = new WebSocketServer({ port: 0 })
real.on('connection', (socket) => socket.on('message', (data) => {
  received.push(String(data))
  socket.send(`echo:${data}`)
}))
const url = `ws://localhost:${(real.address() as AddressInfo).port}/`
const link = ws.link(url)
const server = setupServer()
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => {
  server.resetHandlers()
  received.length = 0
})
afterAll(() => {
  server.close()
  real.close()
})

async function talk() {
  const messages: string[] = []
  const socket = new WebSocket(url)
  socket.addEventListener('message', (event) => messages.push(String(event.data)))
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve)
    socket.addEventListener('error', reject)
  })
  socket.send('hi')
  await new Promise((resolve) => setTimeout(resolve, 150))
  socket.close()
  return messages
}

it('mocks without a server connection', async () => {
  server.use(link.addEventListener('connection', ({ client }) => {
    client.send('welcome')
    client.addEventListener('message', (event) => client.send(`ack:${event.data}`))
  }))
  expect(await talk()).toEqual(['welcome', 'ack:hi'])
  expect(received).toEqual([])
})

it('server.connect() alone forwards both directions', async () => {
  server.use(link.addEventListener('connection', ({ server }) => server.connect()))
  expect(await talk()).toEqual(['echo:hi'])
  expect(received).toEqual(['hi'])
})

it('forwarding by hand after connect() duplicates every message', async () => {
  server.use(link.addEventListener('connection', ({ client, server }) => {
    server.connect()
    client.addEventListener('message', (event) => server.send(event.data))
    server.addEventListener('message', (event) => client.send(event.data))
  }))
  const messages = await talk()
  expect(received).toEqual(['hi', 'hi'])
  expect(messages).toHaveLength(4)
})

it('preventDefault() plus send() replaces a message', async () => {
  server.use(link.addEventListener('connection', ({ client, server }) => {
    server.connect()
    server.addEventListener('message', (event) => {
      event.preventDefault()
      client.send(`patched:${event.data}`)
    })
  }))
  expect(await talk()).toEqual(['patched:echo:hi'])
})

it("'error' fails an unhandled connection; the lifecycle event is websocket:connection", async () => {
  const onConnection = vi.fn()
  server.events.on('websocket:connection', ({ url }) => onConnection(url.href))
  vi.spyOn(console, 'error').mockImplementation(() => {})
  await expect(talk()).rejects.toBeDefined()
  expect(onConnection).toHaveBeenCalledWith(url)
  server.events.removeAllListeners()
  vi.restoreAllMocks()
})
