import { act } from '@testing-library/react'
import { expect, test } from 'vitest'
import { hashKey, partialMatchKey, useQuery } from '@tanstack/react-query'
import { mount, newClient, wait } from './harness'

test('functions, Map, Set and undefined vanish from the hash, so different keys share one entry', () => {
  expect(hashKey(['users', { filter: (n: number) => n > 1 }])).toBe(hashKey(['users', { filter: (n: number) => n < 1 }]))
  expect(hashKey(['users', { filter: () => true }])).toBe('["users",{}]')
  expect(hashKey(['a', new Map([['x', 1]])])).toBe(hashKey(['a', new Map([['y', 2]])]))
  expect(hashKey(['a', new Set([1])])).toBe('["a",{}]')
  expect(hashKey(['a', { q: undefined }])).toBe(hashKey(['a', {}]))
})
test('URLSearchParams collide too', () => {
  expect(hashKey(['search', new URLSearchParams({ q: 'a' })])).toBe('["search",{}]')
})
test('a Date in an invalidation filter matches every other Date', () => {
  expect(partialMatchKey(['e', new Date(1)], ['e', new Date(2)])).toBe(true)
})
test('a private field is invisible', () => {
  class Search {
    #q: string
    constructor(q: string) {
      this.#q = q
    }
    get q() {
      return this.#q
    }
  }
  expect(hashKey(['s', new Search('a')])).toBe(hashKey(['s', new Search('b')]))
})
test('a Date hashes to its ISO string by value; a new Date per render is a new key', () => {
  expect(hashKey(['e', new Date(0)])).toBe('["e","1970-01-01T00:00:00.000Z"]')
  expect(hashKey(['e', new Date(0)])).toBe(hashKey(['e', new Date(0)]))
  expect(hashKey(['e', new Date(0)])).not.toBe(hashKey(['e', new Date(1)]))
})
test('bigint throws, object key order does not matter', () => {
  expect(() => hashKey(['a', 1n])).toThrow(TypeError)
  expect(hashKey(['a', { b: 1, c: 2 }])).toBe(hashKey(['a', { c: 2, b: 1 }]))
})

test('a new Date per render never stops fetching; a stable date fetches once', async () => {
  const stable = new Date(0)
  const requests = async (date: () => Date) => {
    let count = 0
    const Events = () => <p>{useQuery({ queryKey: ['e', { date: date() }], staleTime: Infinity, queryFn: async () => { count++; await wait(2); return count } }).data}</p>
    const view = mount(newClient(), <Events />)
    for (let i = 0; i < 100 && count < 10; i++) await act(() => wait(10))
    view.unmount()
    return count
  }
  expect(await requests(() => stable)).toBe(1)
  expect(await requests(() => new Date())).toBeGreaterThanOrEqual(10)
})
