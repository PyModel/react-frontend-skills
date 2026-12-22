import { expect, it } from 'vitest'
import { runFixture } from './run-fixture'

it('assertion rules', { timeout: 60_000 }, () => {
  const { tests, output } = runFixture('assert')
  const failed = Object.entries(tests).filter(([, test]) => test.status === 'failed')
  expect(Object.fromEntries(failed.map(([name, test]) => [name, test.message]))).toEqual({
    'callback never runs, assertions(1)': expect.stringContaining('expected number of assertions to be 1, but got 0'),
    soft: expect.stringMatching(/expected 1 to be 2[\s\S]*expected 3 to be 4/),
    'boolean comparison': expect.stringContaining('expected false to be true'),
    'specific matcher': expect.stringContaining('to have a length of 2 but got 1'),
    'fails: fixed bug': expect.stringContaining('Expect test to fail'),
  })
  expect(Object.keys(tests)).toEqual(expect.arrayContaining(['100 with 10% off is 90', 'rejects a discount of -1 percent']))
  expect(tests['todo entry'].status).toBe('todo')
  expect(tests['failing assertion in an event listener'].status).toBe('passed')
  expect(output).toMatch(/Unhandled Error[\s\S]*to be 'deleted'/)
})
