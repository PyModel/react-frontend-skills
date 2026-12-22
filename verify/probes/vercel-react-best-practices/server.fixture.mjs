// Runs under `node --conditions=react-server`, where `react` is the Server Component build.
import { createRequire } from 'node:module'
import { cache, createElement as h } from 'react'

const require = createRequire(import.meta.url)
const { renderToReadableStream, registerClientReference } = require('next/dist/compiled/react-server-dom-turbopack/server.node.js')

const Client = registerClientReference(() => {}, 'Client', 'default')
const manifest = new Proxy({}, { get: (_, id) => ({ id, name: 'default', chunks: [] }) })
const flight = async (element) => new Response(renderToReadableStream(element, manifest)).text()
const count = (text, part) => text.split(part).length - 1
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// server-dedup-props
const names = ['name-b', 'name-a']
const users = [{ label: 'user-b' }, { label: 'user-a' }]
const props = {
  sameReference: count(await flight(h(Client, { names, again: names })), 'name-a'),
  sortedStrings: count(await flight(h(Client, { names, sorted: names.toSorted() })), 'name-a'),
  sortedObjects: count(await flight(h(Client, { users, sorted: users.toReversed() })), 'user-a'),
  copiedObjects: count(await flight(h(Client, { users, copy: users.map((u) => ({ ...u })) })), 'user-a'),
}

// server-serialization
const user = Object.fromEntries(Array.from({ length: 50 }, (_, i) => ['field' + i, 'value' + i]))
const sent = (text) => Object.values(user).filter((value) => text.includes('"' + value + '"')).length
const fields = { whole: sent(await flight(h(Client, { user }))), single: sent(await flight(h(Client, { name: user.field0 }))) }

// server-parallel-fetching: when does each fetch start?
async function starts(build) {
  const started = {}
  const begin = performance.now()
  const load = async (name) => {
    started[name] = performance.now() - begin
    await wait(60)
    return name
  }
  await flight(h(build(load)))
  return started
}
const nested = await starts((load) => {
  const Sidebar = async () => h('nav', null, await load('sidebar'))
  return async () => h('div', null, await load('header'), h(Sidebar))
})
const siblings = await starts((load) => {
  const Header = async () => h('div', null, await load('header'))
  const Sidebar = async () => h('nav', null, await load('sidebar'))
  return () => h('div', null, h(Header), h(Sidebar))
})

// server-no-shared-module-state: two overlapping requests
let currentUser = null
const SharedDashboard = async () => h('p', null, currentUser)
const SharedPage = async ({ name, delay }) => {
  currentUser = await Promise.resolve(name)
  await wait(delay)
  return h(SharedDashboard)
}
const LocalPage = async ({ name, delay }) => {
  const local = await Promise.resolve(name)
  await wait(delay)
  return h('p', null, local)
}
const overlap = (Page) => Promise.all([flight(h(Page, { name: 'alice', delay: 30 })), flight(h(Page, { name: 'bob', delay: 10 }))])
const leak = { shared: (await overlap(SharedPage))[0].includes('bob'), local: (await overlap(LocalPage))[0].includes('bob') }

// server-cache-react
let queries = 0
const byObject = cache(async (params) => (queries++, params.uid))
const byId = cache(async (uid) => (queries++, uid))
const run = async (calls) => {
  queries = 0
  const Reader = async () => (await Promise.all(calls())).join()
  await flight(h(Reader))
  return queries
}
const shared = { uid: 1 }
const cached = {
  inlineObject: await run(() => [byObject({ uid: 1 }), byObject({ uid: 1 })]),
  primitive: await run(() => [byId(1), byId(1)]),
  sameObject: await run(() => [byObject(shared), byObject(shared)]),
}
queries = 0
await Promise.all([byId(1), byId(1)])

console.log(JSON.stringify({ props, fields, nested, siblings, leak, cached, outsideRender: queries }))
