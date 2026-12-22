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
  expect(result.nested).toEqual(['start header', 'end header', 'start sidebar', 'end sidebar'])
  expect(result.siblings.slice(0, 2)).toEqual(['start header', 'start sidebar'])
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
  const run = async (chained: boolean) => {
    const slow = Promise.withResolvers<void>()
    const authors: number[] = []
    const getChat = async (id: number) => {
      if (id === 0) await slow.promise
      return { author: id }
    }
    const getUser = async (id: number) => void authors.push(id)
    const done = chained
      ? Promise.all([0, 1].map((id) => getChat(id).then((chat) => getUser(chat.author))))
      : Promise.all([0, 1].map(getChat)).then((chats) => Promise.all(chats.map((chat) => getUser(chat.author))))
    await new Promise((resolve) => setTimeout(resolve, 5))
    const whileSlow = [...authors]
    slow.resolve()
    await done
    return whileSlow
  }
  expect(await run(false)).toEqual([])
  expect(await run(true)).toEqual([1])
})
