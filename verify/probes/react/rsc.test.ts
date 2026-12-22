// @vitest-environment node
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { expect, test } from 'vitest'

const run = () => JSON.parse(execFileSync(process.execPath, ['--conditions=react-server', join(import.meta.dirname, 'rsc.fixture.mjs')], { encoding: 'utf8' }).trim().split('\n').at(-1)!)
const result = run()

test('rsc-serializable-props: Date, Map, Set, typed arrays, promises, bigint, undefined and JSX cross the boundary', () => {
  expect(Object.values(result.accepted)).not.toContain(false)
})

test('rsc-serializable-props: plain functions, class instances and local symbols do not', () => {
  expect(result.rejected.function).toContain('Functions cannot be passed directly to Client Components')
  expect(result.rejected.classInstance).toContain('Only plain objects')
  expect(result.rejected.symbol).toBeTruthy()
})

test('rsc-context-provider: a Server Component renders a context from a client module', () => {
  expect(result.provider.errors).toEqual([])
  expect(result.provider.payload).toContain('ThemeContext')
  expect(result.provider.payload).toContain('dark')
  expect(result.serverExports).not.toContain('useContext')
  expect(result.serverExports).not.toContain('createContext')
})

test('data-cache-deduplication: cache() runs once per request and again for the next request', () => {
  expect(result.cache).toEqual({ sameRequest: 1, nextRequest: 2 })
})

test('rsc-avoid-client-only-libs: importing motion fails on createContext, not on window', () => {
  expect(result.motion).toContain('createContext')
  expect(result.motion).not.toContain('window')
})

test('rsc-composition-pattern: a Server Component passed as children is rendered on the server', () => {
  expect(result.slot.errors).toEqual([])
  expect(result.slot.payload).toContain('rendered on the server')
  expect(result.slot.payload).not.toContain('ServerContent#')
})
