// Runs under `node --conditions=react-server`, where `react` is the Server Component build.
import { createRequire } from 'node:module'
import { cache, createElement as h, Suspense } from 'react'

const require = createRequire(import.meta.url)
const { renderToReadableStream, registerClientReference } = require('next/dist/compiled/react-server-dom-turbopack/server.node.js')

const clientModule = (id) => registerClientReference(() => {}, id, 'default')
const manifest = new Proxy({}, { get: (_, id) => ({ id, name: 'default', chunks: [] }) })

export async function flight(element) {
  const errors = []
  const stream = renderToReadableStream(element, manifest, { onError: (error) => void errors.push(error.message) })
  return { payload: await new Response(stream).text(), errors }
}

const Client = clientModule('Client')
const props = {
  string: 'text',
  bigint: 1n,
  undefined,
  date: new Date(0),
  map: new Map([['k', 1]]),
  set: new Set([1]),
  bytes: new Uint8Array([1, 2]),
  promise: Promise.resolve('later'),
  element: h('p', null, 'jsx'),
}
const accepted = {}
for (const [name, value] of Object.entries(props)) accepted[name] = (await flight(h(Client, { value }))).errors.length === 0

const rejected = {}
for (const [name, value] of Object.entries({ function: () => {}, classInstance: new Intl.NumberFormat(), symbol: Symbol('local') })) {
  rejected[name] = (await flight(h(Client, { value }))).errors[0] ?? null
}

// A context created in a 'use client' module reaches the server as a client reference.
const Theme = clientModule('ThemeContext')
const provider = await flight(h(Theme, { value: 'dark' }, h('p', null, 'child')))

// A Server Component passed as children to a client component is rendered on the server.
const ServerContent = async () => h('p', null, await Promise.resolve('rendered on the server'))
const slot = await flight(h(Client, null, h(ServerContent)))

let queries = 0
const getUser = cache(async (id) => ({ id, query: ++queries }))
const Reader = async ({ id }) => (await getUser(id)).id
await flight(h('div', null, h(Reader, { id: 1 }), h(Reader, { id: 1 })))
const sameRequest = queries
await flight(h(Reader, { id: 1 }))
const nextRequest = queries

const errorText = async (load) => {
  try {
    await load()
    return null
  } catch (error) {
    return error.message
  }
}

console.log(
  JSON.stringify({
    accepted,
    rejected,
    provider,
    slot,
    cache: { sameRequest, nextRequest },
    serverExports: Object.keys(require('react')),
    motion: await errorText(() => import('framer-motion')),
    suspense: typeof Suspense,
  })
)
