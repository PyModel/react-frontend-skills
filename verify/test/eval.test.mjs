import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
import test from 'node:test'
import { TASKS } from '../eval/codegen.mjs'
import { gradeCode, gradeSelection, selectionCases } from '../eval/run.mjs'
import { RELATED, WANTED } from '../eval/selection.mjs'
import { skillNames } from '../src/extract.mjs'
import { WORKSPACE } from '../src/typecheck.mjs'

const skills = skillNames(join(WORKSPACE, '..', 'skills'))

test('every skill has at least ten requests, and requests are unique', () => {
  assert.deepEqual(Object.keys(WANTED).sort(), skills)
  assert.deepEqual(Object.keys(RELATED).sort(), skills)
  for (const [skill, prompts] of Object.entries(WANTED)) assert.ok(prompts.length >= 10, skill)
  const prompts = selectionCases('all').map(({ prompt }) => prompt)
  assert.equal(new Set(prompts).size, prompts.length)
})

test('the held-out split is about 30% and disjoint from the tuning split', () => {
  const all = selectionCases('all').length
  const held = selectionCases('holdout').length
  assert.equal(held + selectionCases('tune').length, all)
  assert.ok(held / all > 0.22 && held / all < 0.38, `${held}/${all}`)
})

test('selection grading accepts related skills and rejects unrelated or missing ones', () => {
  const zod = { wanted: 'zod' }
  assert.equal(gradeSelection(zod, ['zod', 'typescript', 'python'], skills).correct, true)
  assert.equal(gradeSelection(zod, ['typescript'], skills).missed, true)
  assert.deepEqual(gradeSelection(zod, ['zod', 'playwright'], skills).extra, ['playwright'])
  assert.equal(gradeSelection({ wanted: null }, ['react'], skills).correct, false)
  assert.equal(gradeSelection({ wanted: null }, ['python'], skills).correct, true)
})

test('code grading finds outdated patterns and type errors', async () => {
  const task = TASKS.find(({ id }) => id === 'zod-messages')
  const good = "```ts\nimport { z } from 'zod'\nexport const Signup = z.object({ password: z.string(), confirmPassword: z.string() }).refine((v) => v.password === v.confirmPassword, { error: 'No match', path: ['confirmPassword'] })\n```"
  assert.deepEqual(await gradeCode(task, good), { failures: [], typeErrors: [] })
  const old = "```ts\nimport { z } from 'zod'\nexport const Signup = z.object({ email: z.string().email(), password: z.string({ required_error: 'x' }) })\n```"
  const graded = await gradeCode(task, old)
  assert.ok(graded.failures.length >= 2)
  assert.ok(graded.typeErrors.length >= 1, 'required_error is not a Zod 4 option')
})

test('no paid call happens without --yes and a budget', () => {
  const run = (...args) =>
    spawnSync(process.execPath, [join(WORKSPACE, 'eval', 'run.mjs'), ...args], { encoding: 'utf8', env: { ...process.env, CLAUDE_BIN: '/nonexistent' } })
  assert.equal(run('selection').status, 2)
  assert.equal(run('codegen', '--yes').status, 2)
  assert.equal(run('selection', '--max-usd', '5').status, 2)
  assert.equal(run('cost').status, 0)
})
