import assert from 'node:assert/strict'
import test from 'node:test'
import { skillVersionProblems } from '../src/baseline.mjs'

test('a SKILL.md that states another version of the audited major fails', () => {
  assert.deepEqual(skillVersionProblems('zod', 'Current: Zod 4.6.7.', '4.6.7'), [])
  assert.deepEqual(skillVersionProblems('zod', 'Current: 4.6 (4.6.5).', '4.6.7'), ['zod/SKILL.md states 4.6.5, the pin is 4.6.7'])
  assert.deepEqual(skillVersionProblems('vitest', 'Requires Node.js 22.12.0 and Vite 6.4+', '5.1.2'), [], 'other packages are not checked')
})
