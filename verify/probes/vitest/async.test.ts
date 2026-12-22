import { expect, it } from 'vitest'
import { runFixture } from './run-fixture'

it('async rules', { timeout: 120_000 }, () => {
  const { exitCode, output, tests } = runFixture('async')
  const failed = (name: string, message: string | RegExp) => {
    expect(tests[name], name).toMatchObject({ status: 'failed', message: expect.stringMatching(message) })
  }
  const passed = (name: string) => expect(tests[name], name).toMatchObject({ status: 'passed' })

  failed('unawaited rejects, right message', /was not awaited/)
  passed('try/catch without a throw')
  failed('rejects on a promise that resolves', /instead of rejecting/)

  // The test itself is green; only the run reports the rejection
  passed('unreturned promise with a failing assertion')
  expect(output).toContain('Unhandled Rejection')
  expect(exitCode).toBe(1)

  failed('file snapshot, global expect', /cannot be used without test context/)
  passed('file snapshot, context expect')
  failed('assertions(1), global expect', /expected number of assertions/)
  passed('assertions(1), context expect')

  failed('user.click without await', /Unable to find an element with the text: Count: 1/)
  passed('user.click with await')
  failed('user.click under fake timers without advanceTimers', /timed out/)
  failed('user.click under fake timers with advanceTimers', /timed out/)
  passed('user.click with shouldAdvanceTime')
  passed('user.click with shouldAdvanceTime only')
  failed('poll result after the timeout', /didn't resolve in time/)
})

it('a promise that settles after the worker stopped is lost', { timeout: 60_000 }, () => {
  const { exitCode, tests } = runFixture('unreturned-slow')
  expect(tests['unreturned promise that settles after the file ends'].status).toBe('passed')
  expect(exitCode).toBe(0)
})

it('act() and runAllTimers()', { timeout: 60_000 }, () => {
  const { tests } = runFixture('act')
  expect(tests['no act warning from an unawaited click'].status).toBe('passed')
  expect(tests['runAllTimers with an interval'].message).toContain('Aborting after running 10000 timers')
})
