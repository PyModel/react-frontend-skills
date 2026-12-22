import { cleanup, render } from '@testing-library/react'
import { memo } from 'react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

beforeEach(() => localStorage.clear())
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

test('js-cache-storage: a cache reads once, and clear() in another tab sends key null', () => {
  localStorage.setItem('theme', 'dark')
  const read = vi.spyOn(Storage.prototype, 'getItem')
  const cache = new Map<string, string | null>()
  const get = (key: string) => {
    if (!cache.has(key)) cache.set(key, localStorage.getItem(key))
    return cache.get(key)
  }
  for (let i = 0; i < 10; i++) get('theme')
  expect(read).toHaveBeenCalledTimes(1)
  expect(new StorageEvent('storage').key).toBeNull()
})

test('js-cache-storage: split("=") cuts a cookie value that contains "="', () => {
  const cookies = 'token=YWJj==; theme=dark'
  const cut = Object.fromEntries(cookies.split('; ').map((c) => c.split('=')))
  const whole = Object.fromEntries(cookies.split('; ').map((c) => {
    const at = c.indexOf('=')
    return [c.slice(0, at), c.slice(at + 1)]
  }))
  expect(cut.token).toBe('YWJj')
  expect(whole).toEqual({ token: 'YWJj==', theme: 'dark' })
})

test('js-tosorted-immutable: sort() changes the prop array and keeps its reference, so memo skips the update', () => {
  const users = ['b', 'a']
  const renders = vi.fn()
  const List = memo(({ items }: { items: string[] }) => {
    renders()
    return <p>{items.join()}</p>
  })
  const view = render(<List items={users} />)
  expect(users.toSorted()).toEqual(['a', 'b'])
  expect(users).toEqual(['b', 'a'])
  view.rerender(<List items={users.sort()} />)
  expect(users).toEqual(['a', 'b'])
  expect(renders).toHaveBeenCalledTimes(1)
  expect(view.container.textContent).toBe('b,a')
  view.rerender(<List items={users.toSorted().toReversed()} />)
  expect(renders).toHaveBeenCalledTimes(2)
})

test('js-hoist-regexp: a global regex keeps lastIndex between test() calls', () => {
  const regex = /foo/g
  expect([regex.test('foo'), regex.lastIndex, regex.test('foo'), regex.lastIndex]).toEqual([true, 3, false, 0])
})

test('js-length-check-first: different lengths return before any sort; join() also confuses items with commas', () => {
  const sort = vi.spyOn(Array.prototype, 'toSorted')
  const hasChanges = (a: string[], b: string[]) => {
    if (a.length !== b.length) return true
    const x = a.toSorted()
    const y = b.toSorted()
    return x.some((value, i) => value !== y[i])
  }
  expect(hasChanges(['a'], ['a', 'b'])).toBe(true)
  expect(sort).not.toHaveBeenCalled()
  expect(hasChanges(['b', 'a'], ['a', 'b'])).toBe(false)
  expect(['a,b'].sort().join() === ['a', 'b'].sort().join()).toBe(true)
})

test('js-min-max-loop, js-combine-iterations, js-index-maps: call counts follow the stated complexity', () => {
  const items = Array.from({ length: 1000 }, (_, i) => ({ id: i, value: (i * 7919) % 1009 }))
  const compare = vi.fn((a: { value: number }, b: { value: number }) => b.value - a.value)
  const latest = [...items].sort(compare)[0]
  let visits = 0
  let max = items[0]
  for (const item of items) {
    visits++
    if (item.value > max.value) max = item
  }
  expect(max.value).toBe(latest.value)
  expect(compare.mock.calls.length).toBeGreaterThan(5 * visits)
  let checks = 0
  for (const item of items) items.find((other) => (checks++, other.id === item.id))
  expect(checks).toBe((1000 * 1001) / 2)
})

test('js-flatmap-filter: flatMap returns the same names, with one array per item from the callback', () => {
  const users = [{ name: 'a', active: true }, { name: 'b', active: false }]
  let arrays = 0
  const pick = (u: { name: string; active: boolean }) => (arrays++, u.active ? [u.name] : [])
  expect(users.flatMap(pick)).toEqual(users.map((u) => (u.active ? u.name : null)).filter(Boolean))
  expect(arrays).toBe(users.length)
})

test('js-cache-property-access, js-set-map-lookups: one read before the loop, one lookup per check', () => {
  let reads = 0
  const obj = { get config() { reads++; return { settings: { value: 1 } } } }
  for (let i = 0; i < 50; i++) void obj.config.settings.value
  expect(reads).toBe(50)
  const value = obj.config.settings.value
  for (let i = 0; i < 50; i++) void value
  expect(reads).toBe(51)

  let compared = 0
  const ids = new Proxy(Array.from({ length: 100 }, (_, i) => 'id' + i), {
    get: (target, key) => (typeof key === 'string' && /^\d+$/.test(key) && compared++, Reflect.get(target, key)),
  })
  expect(Array.prototype.includes.call(ids, 'id99')).toBe(true)
  expect(compared).toBe(100)
})

test('js-combine-iterations: three filters visit each item three times', () => {
  const users = [{ admin: true, tester: false }, { admin: false, tester: true }]
  let visits = 0
  const visit = (keep: boolean) => (visits++, keep)
  const split = [users.filter((u) => visit(u.admin)), users.filter((u) => visit(u.tester)), users.filter((u) => visit(!u.admin))]
  expect(visits).toBe(6)
  const combined: (typeof users)[] = [[], [], []]
  for (const user of users) {
    if (user.admin) combined[0].push(user)
    if (user.tester) combined[1].push(user)
    if (!user.admin) combined[2].push(user)
  }
  expect(combined).toEqual(split)
})

test('js-request-idle-callback: the fallback gives a deadline that runs out, so a chunked loop yields and finishes', async () => {
  expect('requestIdleCallback' in globalThis).toBe(false) // jsdom has none, like Safari
  const scheduleIdleWork = (callback: IdleRequestCallback) => {
    const start = Date.now()
    const timeRemaining = () => Math.max(0, 50 - (Date.now() - start))
    return window.setTimeout(() => callback({ didTimeout: false, timeRemaining }), 1)
  }
  let left = 12
  let chunks = 0
  await new Promise<void>((resolve) => {
    const processChunk: IdleRequestCallback = (deadline) => {
      chunks++
      while (left > 0 && deadline.timeRemaining() > 0) {
        const end = performance.now() + 10
        while (performance.now() < end);
        left--
      }
      if (left > 0) scheduleIdleWork(processChunk)
      else resolve()
    }
    scheduleIdleWork(processChunk)
  })
  expect(left).toBe(0)
  expect(chunks).toBeGreaterThan(1)
})
