import { expect, it } from 'vitest'
import { runFixture } from './run-fixture'

it('mock behavior', { timeout: 120_000 }, () => {
  const { tests } = runFixture('mock.fixture')
  const failures = Object.entries(tests).filter(([, test]) => test.status === 'failed')
  expect(Object.fromEntries(failures.map(([name, test]) => [name, test.message.split('\n')[0]]))).toEqual({
    'arrow implementation with new': expect.stringContaining('is not a constructor'),
    'mockImplementation(arrow) with new': expect.stringContaining('is not a constructor'),
    'vi.when with onUnmatched throw': expect.stringContaining('no behavior defined'),
  })
  expect(Object.keys(tests).length).toBeGreaterThan(failures.length + 8)
})

it('a vi.mock factory cannot read a const eagerly, but can read it later', { timeout: 60_000 }, () => {
  const eager = runFixture('mock-outer-variable')
  expect(eager.exitCode).toBe(1)
  expect(eager.output).toContain("Cannot access 'response' before initialization")
  expect(runFixture('mock-outer-lazy').exitCode).toBe(0)
})

it('partial module mocks', { timeout: 60_000 }, () => {
  expect(runFixture('mock-missing-export').output).toMatch(/No "getUser" export is defined on the ".*lib" mock/)
  expect(runFixture('mock-spy-option').exitCode).toBe(0)
})

it('a nested vi.mock fails the file', { timeout: 60_000 }, () => {
  const { exitCode, output } = runFixture('mock-nested')
  expect(exitCode).toBe(1)
  expect(output).toContain("was defined outside of the module's top level scope")
})
