import { expect, it } from 'vitest'
import { runFixture } from './run-fixture'

it('browser APIs in jsdom 31', { timeout: 60_000 }, () => {
  const { tests } = runFixture('browser-apis')
  expect(Object.keys(tests).filter((name) => tests[name].status === 'failed').sort()).toEqual([
    'Element.scrollIntoView',
    'IntersectionObserver',
    'ResizeObserver',
  ])
})

it('stubs from a setup file, with and without unstubGlobals', { timeout: 60_000 }, () => {
  const setup = { FIXTURE_SETUP: './browser-stubs.setup.ts' }
  expect(runFixture('browser-stubs', [], setup).exitCode).toBe(0)
  const { tests } = runFixture('browser-stubs', [], { ...setup, FIXTURE_STRICT: '1' })
  expect(Object.keys(tests).filter((name) => tests[name].status === 'failed')).toEqual(['stubGlobal in a setup file'])
})

it('@testing-library/jest-dom needs its /vitest entry without globals', { timeout: 60_000 }, () => {
  expect(runFixture('setup-matchers').output).toContain('expect is not defined')
  expect(runFixture('setup-vitest-entry').exitCode).toBe(0)
})

it('vi.mock does not reach a module that the setup file loaded', { timeout: 60_000 }, () => {
  expect(runFixture('cached').exitCode).toBe(0)
  const { tests } = runFixture('cached', [], { FIXTURE_SETUP: './cached.setup.ts' })
  expect(tests['own import'].status).toBe('passed')
  expect(tests['import through a cached module'].message).toContain("expected 'real' to be 'mock'")
})
