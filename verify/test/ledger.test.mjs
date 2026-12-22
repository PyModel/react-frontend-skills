import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { ledgerProblems, stamp } from '../src/ledger.mjs'

const entry = { verdict: 'PROVEN', evidence: 'The checker rejects the incorrect block.', source: 'https://zod.dev/api' }

function fixture(context, ledger) {
  const root = mkdtempSync(join(tmpdir(), 'rfs-ledger-'))
  context.after(() => rmSync(root, { recursive: true, force: true }))
  mkdirSync(join(root, 'skills', 'demo', 'references'), { recursive: true })
  mkdirSync(join(root, 'ledger'))
  writeFileSync(join(root, 'skills', 'demo', 'references', 'a-one.md'), '# One\n')
  writeFileSync(join(root, 'ledger', 'demo.json'), JSON.stringify(ledger))
  const options = { ledgerDir: join(root, 'ledger') }
  return {
    rule: join(root, 'skills', 'demo', 'references', 'a-one.md'),
    problems: (against) => ledgerProblems(join(root, 'skills'), 'demo', against, options),
    stamp: (against) => stamp(join(root, 'skills'), 'demo', against, [], options),
    read: () => JSON.parse(readFileSync(join(root, 'ledger', 'demo.json'), 'utf8')),
  }
}

test('a stamped verdict passes until the rule text changes', (context) => {
  const demo = fixture(context, { 'a-one': entry })
  assert.match(demo.problems()[0], /changed since its verdict/)
  demo.stamp('zod@4.6.7')
  assert.deepEqual(demo.problems('zod@4.6.7'), [])
  writeFileSync(demo.rule, '# One, edited\n')
  assert.match(demo.problems('zod@4.6.7')[0], /changed since its verdict/)
})

test('a new minor of the audited package makes verdicts stale, a patch does not', (context) => {
  const demo = fixture(context, { 'a-one': entry })
  demo.stamp('zod@4.6.7')
  assert.deepEqual(demo.problems('zod@4.6.9'), [])
  assert.match(demo.problems('zod@4.7.0')[0], /verified against zod@4\.6\.7, the baseline is zod@4\.7\.0/)
})

test('blank, unknown and unsupported verdicts fail', (context) => {
  assert.match(fixture(context, {}).problems()[0], /no verdict/)
  assert.match(fixture(context, { 'a-one': entry, gone: entry }).problems()[0], /rule that does not exist/)
  const weak = fixture(context, { 'a-one': { verdict: 'REFUTED', evidence: 'ok', source: 'node_modules/no-such-package/x.d.ts' } })
  weak.stamp()
  const problems = weak.problems().join('\n')
  assert.match(problems, /verdict must be PROVEN or JUDGEMENT/)
  assert.match(problems, /evidence is missing/)
  assert.match(problems, /source does not exist/)
})
