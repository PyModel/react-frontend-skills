import { expect, it } from 'vitest'
import { runFixture } from '../vitest/run-fixture'

it('isolate-no-shared-state: the dependent test fails alone and when shuffled', { timeout: 60_000 }, () => {
  expect(runFixture('tdd').exitCode).toBe(0)
  expect(runFixture('tdd', ['-t', 'adds a second item']).exitCode).toBe(1)
  const runs = [1, 2, 3, 4, 5, 6].map((seed) => runFixture('tdd', ['--sequence.shuffle.tests', `--sequence.seed=${seed}`]).exitCode)
  expect(runs).toContain(1)
})

it('assert-no-assertions-antipattern: requireAssertions fails a test without expect', { timeout: 60_000 }, () => {
  const { tests } = runFixture('tdd', [], { FIXTURE_REQUIRE_ASSERTIONS: '1' })
  expect(tests['adds an item'].status).toBe('passed')
  expect(tests['no assertion']).toEqual({ status: 'failed', message: expect.stringContaining('expected any number of assertion') })
})

it('perf-fix-flaky-tests, org-parameterized-tests: repeats, retry, order and titles', { timeout: 60_000 }, () => {
  const { tests } = runFixture('flaky')
  const status = Object.fromEntries(Object.entries(tests).map(([name, test]) => [name, test.status]))
  expect(status).toEqual({
    'rejects user@: missing domain': 'passed',
    repeats: 'failed',
    retry: 'passed',
    'racy draft': 'failed',
    'ordered draft': 'passed',
  })
})
