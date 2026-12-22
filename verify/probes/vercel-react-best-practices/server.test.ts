// @vitest-environment node
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { LRUCache } from 'lru-cache'
import { expect, test } from 'vitest'

const result = JSON.parse(
  execFileSync(process.execPath, ['--conditions=react-server', join(import.meta.dirname, 'server.fixture.mjs')], { encoding: 'utf8' }).trim().split('\n').at(-1)!,
)

test('server-dedup-props: one reference is sent once, a new array repeats strings but not the objects in it', () => {
  expect(result.props).toEqual({ sameReference: 1, sortedStrings: 2, sortedObjects: 1, copiedObjects: 2 })
})

test('server-serialization: every field of a passed object is in the payload', () => {
  expect(result.fields).toEqual({ whole: 50, single: 1 })
})

test('server-parallel-fetching: a child starts after its parent, siblings start together', () => {
  expect(result.nested.sidebar - result.nested.header).toBeGreaterThan(50)
  expect(Math.abs(result.siblings.sidebar - result.siblings.header)).toBeLessThan(30)
})

test('server-no-shared-module-state: overlapping renders read the value of the other request', () => {
  expect(result.leak).toEqual({ shared: true, local: false })
})

test('server-cache-react: new objects miss, primitives and the same object hit, and nothing is cached outside a render', () => {
  expect(result.cached).toEqual({ inlineObject: 2, primitive: 1, sameObject: 1 })
  expect(result.outsideRender).toBe(2)
})

test('server-cache-lru: the entry lives across calls until its ttl ends', () => {
  let now = 1000
  const cache = new LRUCache<string, { id: string }>({ max: 1000, ttl: 5 * 60 * 1000, ttlResolution: 0, perf: { now: () => now } })
  cache.set('1', { id: '1' })
  expect(cache.get('1')).toEqual({ id: '1' })
  now += 5 * 60 * 1000 + 1
  expect(cache.get('1')).toBeUndefined()
})

test('server-parallel-nested-fetching: chained fetches do not wait for the slowest first step', async () => {
  const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
  const run = async (chained: boolean) => {
    const begin = performance.now()
    const authorStart: number[] = []
    const getChat = async (id: number) => (await wait(id === 0 ? 80 : 5), { author: id })
    const getUser = async (id: number) => void (authorStart[id] = performance.now() - begin)
    if (chained) await Promise.all([0, 1].map((id) => getChat(id).then((chat) => getUser(chat.author))))
    else await Promise.all((await Promise.all([0, 1].map(getChat))).map((chat) => getUser(chat.author)))
    return authorStart[1]
  }
  expect(await run(false)).toBeGreaterThan(70)
  expect(await run(true)).toBeLessThan(50)
})
