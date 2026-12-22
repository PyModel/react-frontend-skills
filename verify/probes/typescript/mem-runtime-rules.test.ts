// @vitest-environment node
import { setFlagsFromString } from 'node:v8'
import { runInNewContext } from 'node:vm'
import { describe, expect, test, vi } from 'vitest'

setFlagsFromString('--expose-gc')
const collect = runInNewContext('gc') as () => void

const held: unknown[] = []
/** Builds an object, lets `keep` create something long-lived from it, and reports whether the object survives garbage collection. */
async function survives(keep: (rows: number[]) => unknown): Promise<boolean> {
  const ref = (() => {
    const rows = new Array<number>(100_000).fill(0)
    held.push(keep(rows))
    return new WeakRef(rows)
  })()
  for (let i = 0; i < 5; i++) {
    await new Promise((resolve) => setTimeout(resolve, 5))
    collect()
  }
  return ref.deref() !== undefined
}

describe('memory rules', () => {
  test('mem-avoid-closure-leaks: a closure keeps the object it uses, also for its siblings', async () => {
    expect(await survives((rows) => () => rows.length)).toBe(true)
    expect(await survives((rows) => { const count = rows.length; return () => count })).toBe(false)
    expect(await survives((rows) => { const count = rows.length; const other = () => rows; void other; return () => count })).toBe(true)
  })

  test('mem-cleanup-event-listeners: a live target keeps the callback, abort or a discarded target releases it', async () => {
    const target = new EventTarget()
    held.push(target)
    expect(await survives((rows) => target.addEventListener('x', () => rows.length))).toBe(true)
    expect(await survives((rows) => {
      const controller = new AbortController()
      target.addEventListener('x', () => rows.length, { signal: controller.signal })
      controller.abort()
    })).toBe(false)
    expect(await survives((rows) => { new EventTarget().addEventListener('x', () => rows.length) })).toBe(false)
  })

  test('mem-clear-timers: an interval keeps its callback until it is cleared, a timeout releases it after it fired', async () => {
    expect(await survives((rows) => { setInterval(() => rows.length, 1e6).unref() })).toBe(true)
    expect(await survives((rows) => { clearInterval(setInterval(() => rows.length, 1e6)) })).toBe(false)
    expect(await survives((rows) => { setTimeout(() => rows.length, 1) })).toBe(false)
  })

  test('mem-use-weakmap-for-metadata: Map keeps the key, WeakMap does not, symbols are valid keys', async () => {
    expect(await survives((rows) => new Map([[rows, 1]]))).toBe(true)
    expect(await survives((rows) => new WeakMap([[rows, { rows }]]))).toBe(false)
    expect(new WeakMap([[Symbol('a'), 1]])).toBeInstanceOf(WeakMap)
    expect(() => new WeakMap([[Symbol.for('a'), 1]])).toThrow(TypeError)
  })

  test('mem-avoid-global-state: lru-cache honours max and ttl', async () => {
    const { LRUCache } = await import('lru-cache')
    const cache = new LRUCache<string, { id: number }>({ max: 2, ttl: 20 })
    for (const id of [1, 2, 3]) cache.set(String(id), { id })
    expect([cache.get('1'), cache.get('3')]).toEqual([undefined, { id: 3 }])
    await new Promise((resolve) => setTimeout(resolve, 40))
    expect(cache.get('3')).toBeUndefined()
  })
})

describe('runtime rules', () => {
  test('runtime-avoid-object-spread-in-loops: the accumulator spread copies n(n-1)/2 entries', () => {
    let copied = 0
    const items = Array.from({ length: 100 }, (_, i) => String(i))
    items.reduce<Record<string, number>>((acc, key) => {
      copied += Object.keys(acc).length
      return { ...acc, [key]: 1 }
    }, {})
    expect(copied).toBe((100 * 99) / 2)
  })

  test('runtime-cache-property-access: toLocaleString with options costs a multiple of a reused formatter, and prints the same', () => {
    const options = { style: 'currency', currency: 'EUR' } as const
    const euro = new Intl.NumberFormat('de-DE', options)
    expect(euro.format(1234.5)).toBe((1234.5).toLocaleString('de-DE', options))
    const time = (run: (value: number) => void) => { const start = performance.now(); for (let i = 0; i < 2000; i++) run(i); return performance.now() - start }
    time((value) => euro.format(value))
    expect(time((value) => value.toLocaleString('de-DE', options))).toBeGreaterThan(5 * time((value) => euro.format(value)))
  })

  test('runtime-prefer-array-methods: structuredClone limits', () => {
    class Money { constructor(public cents: number) {} }
    expect(() => structuredClone({ run: () => 1 })).toThrow(/could not be cloned/)
    expect(structuredClone(new Money(1))).not.toBeInstanceOf(Money)
    expect(Object.groupBy([{ role: 'a' }], (user) => user.role).a).toEqual([{ role: 'a' }])
  })

  test('runtime-use-for-of-for-iteration: forEach does not wait, for-in visits extra string keys', async () => {
    const sent = vi.fn()
    const send = () => new Promise<void>((resolve) => setTimeout(() => { sent(); resolve() }, 5))
    await (async () => { [1, 2].forEach(async () => { await send() }) })()
    expect(sent).toHaveBeenCalledTimes(0)
    await new Promise((resolve) => setTimeout(resolve, 20))
    sent.mockClear()
    await (async () => { for (const _ of [1, 2]) await send() })()
    expect(sent).toHaveBeenCalledTimes(2)
    const keys: string[] = []
    for (const key in Object.assign(['x'], { extra: 1 })) keys.push(key)
    expect(keys).toEqual(['0', 'extra'])
  })

  test('runtime-use-string-methods: slice(-6) truncates, padStart does not', () => {
    expect(('000000' + 1234567).slice(-6)).toBe('234567')
    expect(String(1234567).padStart(6, '0')).toBe('1234567')
    expect(String(42).padStart(6, '0')).toBe('000042')
  })
})
