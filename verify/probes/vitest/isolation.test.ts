import { expect, it } from 'vitest'
import { runFixture } from './run-fixture'

it('what leaks into the next test, and which options stop it', { timeout: 120_000 }, () => {
  const status = (run: ReturnType<typeof runFixture>) =>
    Object.fromEntries(Object.entries(run.tests).filter(([name]) => name.startsWith('b: ')).map(([name, test]) => [name, test.status]))

  expect(status(runFixture('isolation'))).toEqual({
    'b: spy is gone': 'failed',
    'b: one call again': 'passed', // clearMocks is on by default
    'b: override is gone': 'failed',
    'b: stub is gone': 'failed',
    'b: document is empty': 'failed', // Testing Library cleans up only when afterEach is a global
  })
  // globals, restoreMocks, mockReset, unstubEnvs
  expect(new Set(Object.values(status(runFixture('isolation', [], { FIXTURE_STRICT: '1' }))))).toEqual(new Set(['passed']))
})

it('hooks, fixtures and module reset', { timeout: 60_000 }, () => {
  const { tests } = runFixture('hooks')
  const failed = Object.entries(tests).filter(([, test]) => test.status === 'failed')
  expect(failed.map(([name, test]) => name + ': ' + test.message.slice(0, 300))).toEqual([expect.stringContaining('fails on purpose')])
})

it('VITEST_POOL_ID stays within maxWorkers, VITEST_WORKER_ID counts up per file', { timeout: 60_000 }, () => {
  const titles = Object.keys(runFixture('ids', ['--maxWorkers=1']).tests)
  expect(titles.map((title) => title.match(/pool (\d+)/)?.[1])).toEqual(['1', '1', '1'])
  expect(titles.map((title) => title.match(/worker (\d+)/)?.[1]).toSorted()).toEqual(['1', '2', '3'])
})

it('restoreMocks has no CLI flag', { timeout: 60_000 }, () => {
  expect(() => runFixture('isolation', ['--restoreMocks'])).toThrow(/Unknown option/)
})

it('only: skips the rest of the file, fails the run in CI, and -t selects by " > " path', { timeout: 120_000 }, () => {
  expect(runFixture('only').tests).toMatchObject({ focused: { status: 'passed' }, other: { status: 'skipped' } })
  const ci = runFixture('only', [], { CI: '1' })
  expect(ci.exitCode).toBe(1)
  expect(ci.tests.focused.message).toContain('Unexpected .only modifier')
  expect(runFixture('only', ['--allowOnly=false']).exitCode).toBe(1)
  expect(runFixture('only', ['-t', 'UserService > create']).exitCode).toBe(0)
})
