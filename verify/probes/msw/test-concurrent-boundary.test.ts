// @vitest-environment node
import { afterAll, aroundEach, beforeAll, describe, it } from 'vitest'
import { http, HttpResponse } from 'msw/http'
import { setupServer } from 'msw/node'

const url = 'https://api.example.com/user'
const server = setupServer(http.get(url, () => HttpResponse.json({ name: 'John' })))
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterAll(() => server.close())
const status = async () => (await fetch(url)).status
const pause = () => new Promise((resolve) => setTimeout(resolve, 20))

describe('server.boundary() per test', () => {
  it.concurrent('baseline', server.boundary(async ({ expect }) => {
    await pause()
    expect(await status()).toBe(200)
  }))
  it.concurrent('override', server.boundary(async ({ expect }) => {
    server.use(http.get(url, () => new HttpResponse(null, { status: 500 })))
    await pause()
    expect(await status()).toBe(500)
  }))
})

describe('aroundEach', () => {
  aroundEach((runTest) => server.boundary(runTest)())
  it.concurrent('baseline', async ({ expect }) => {
    await pause()
    expect(await status()).toBe(200)
  })
  it.concurrent('override', async ({ expect }) => {
    server.use(http.get(url, () => new HttpResponse(null, { status: 500 })))
    await pause()
    expect(await status()).toBe(500)
  })
})

describe('without a boundary', () => {
  it.concurrent('sees the override of its neighbour', async ({ expect }) => {
    await pause()
    expect(await status()).toBe(500)
  })
  it.concurrent('override', async () => {
    server.use(http.get(url, () => new HttpResponse(null, { status: 500 })))
    await pause()
  })
})
