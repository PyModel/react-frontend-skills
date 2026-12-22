import { afterAll, afterEach, aroundEach, describe, expect, it, onTestFinished, test as base, vi } from 'vitest'

const log: string[] = []
describe('aroundEach', () => {
  aroundEach(async (runTest) => {
    log.push('before')
    await runTest()
    log.push('rollback')
  })
  afterEach(() => void log.push('afterEach'))
  it('fails on purpose', () => {
    onTestFinished(() => void log.push('onTestFinished'))
    expect(1).toBe(2)
  })
})
it('teardown ran after the failure', () => {
  expect(log.toSorted()).toEqual(['afterEach', 'before', 'onTestFinished', 'rollback'])
  expect(log.indexOf('afterEach')).toBeLessThan(log.indexOf('rollback'))
})

const test = base.extend('users', (): string[] => ['Alice'])
test('fixture a', ({ users }) => {
  users.push('Bob')
  expect(users).toHaveLength(2)
})
test('fixture b', ({ users }) => {
  expect(users).toEqual(['Alice'])
})

it('using restores a spy at the end of the scope', () => {
  const target = { read: () => 'real' }
  {
    using spy = vi.spyOn(target, 'read').mockReturnValue('mocked')
    expect(target.read()).toBe('mocked')
    expect(spy).toHaveBeenCalledOnce()
  }
  expect(target.read()).toBe('real')
})
it('resetModules creates new classes', async () => {
  const first = await import('./lib')
  vi.resetModules()
  const second = await import('./lib')
  expect(new second.LibError()).not.toBeInstanceOf(first.LibError)
})
it('resetModules keeps doMock registrations', async () => {
  vi.doMock('./lib', () => ({ getUser: () => 'doMock' }))
  vi.resetModules()
  expect(await import('./lib')).toMatchObject({ getUser: expect.any(Function) })
  expect('greet' in (await import('./lib'))).toBe(false)
  vi.doUnmock('./lib')
  vi.resetModules()
  expect('greet' in (await import('./lib'))).toBe(true)
})
it('a static import keeps the first env value', async () => {
  const { url } = await import('./env')
  vi.stubEnv('PROBE_URL', 'staging')
  expect(url).toBe('unset')
  vi.resetModules()
  expect((await import('./env')).url).toBe('staging')
  vi.unstubAllEnvs()
})
afterAll(() => {})
