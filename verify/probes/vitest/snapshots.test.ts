import { expect, it } from 'vitest'
import { runFixture } from './run-fixture'

it('snapshot format and CI behavior', { timeout: 120_000 }, () => {
  const local = runFixture('snapshot')
  const failed = (run: typeof local) => Object.keys(run.tests).filter((name) => run.tests[name].status === 'failed')
  // Keys are sorted, dates are unquoted and every line ends with a comma
  expect(failed(local)).toEqual(['object with quoted date and no trailing commas'])
  // The render() result contains the queries, not only the markup
  expect(local.snapshot).toContain('"findAllByAltText": [Function]')
  expect(local.snapshot).toContain('exports[`hints > default 1`]')
  // In CI a missing snapshot is a failure
  expect(failed(runFixture('snapshot', [], { CI: '1' }))).toContain('new file snapshot')
})
