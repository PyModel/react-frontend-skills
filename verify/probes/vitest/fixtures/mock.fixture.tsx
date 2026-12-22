import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as lib from './lib'

const { hoisted } = vi.hoisted(() => ({ hoisted: vi.fn() }))
vi.mock('./profile', async (importOriginal) => ({ ...(await importOriginal<typeof import('./profile')>()), profile: hoisted }))
import { counter, profile } from './profile'

afterEach(() => {
  vi.restoreAllMocks()
  vi.doUnmock('./lib')
  vi.resetModules()
})

it('vi.hoisted value in a factory, other exports real', async () => {
  hoisted.mockResolvedValue('hoisted')
  expect(await profile(1)).toBe('hoisted')
  expect(counter.value).toBe(0)
})
it('spyOn an export: callers in other modules see it', async () => {
  const freshLib = await import('./lib')
  const actual = await vi.importActual<typeof import('./profile')>('./profile')
  vi.spyOn(freshLib, 'getUser').mockResolvedValue({ id: 1, name: 'spy' })
  expect(await actual.profile(1)).toBe('spy')
})
it('spyOn an export: callers in the same module do not', async () => {
  vi.spyOn(lib, 'getUser').mockResolvedValue({ id: 1, name: 'spy' })
  expect(await lib.greet(1)).toBe('Hello real')
})
it('doMock before a dynamic import', async () => {
  vi.doMock('./lib', () => ({ getUser: async () => ({ id: 1, name: 'doMock' }) }))
  const actual = await vi.importActual<typeof import('./profile')>('./profile')
  expect(await actual.profile(1)).toBe('doMock')
})
describe('resetModules', () => {
  beforeEach(() => void vi.resetModules())
  it('a: changes module state', async () => {
    const actual = await vi.importActual<typeof import('./profile')>('./profile')
    actual.counter.value = 5
  })
  it('b: module state is fresh', async () => {
    const actual = await vi.importActual<typeof import('./profile')>('./profile')
    expect(actual.counter.value).toBe(0)
  })
})
it('arrow implementation with new', () => {
  const Observer = vi.fn(() => ({ observe: vi.fn() }))
  new (Observer as unknown as new () => unknown)()
})
it('mockImplementation(arrow) with new', () => {
  const Observer = vi.fn().mockImplementation(() => ({ observe: vi.fn() }))
  new Observer()
})
it('class implementation with new', () => {
  const Observer = vi.fn(class { observe = vi.fn() })
  expect(new Observer().observe).toBeTypeOf('function')
  expect(Observer).toHaveBeenCalledOnce()
})
it('vi.when answers per argument', () => {
  const get = vi.fn<(key: string) => string | null>(() => null)
  vi.when(get).calledWith('a').thenReturn('A')
  expect([get('a'), get('b')]).toEqual(['A', null])
})
it('vi.when with onUnmatched throw', () => {
  const get = vi.fn<(key: string) => string>()
  vi.when(get, { onUnmatched: 'throw' }).calledWith('a').thenReturn('A')
  get('b')
})
it('restoreAllMocks keeps vi.fn implementations and history', () => {
  const fn = vi.fn(() => 'original')
  fn.mockReturnValue('override')
  fn()
  vi.restoreAllMocks()
  expect(fn()).toBe('override')
  expect(fn).toHaveBeenCalledTimes(2)
  vi.resetAllMocks()
  expect(fn).not.toHaveBeenCalled()
  expect(fn()).toBe('original')
})
