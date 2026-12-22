import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
import test from 'node:test'
import { TASKS, USES } from '../eval/codegen.mjs'
import { answerErrors, answerFiles, answerText } from '../eval/answer.mjs'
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
  assert.deepEqual(await gradeCode(task, good), { outdated: [], missing: [], typeErrors: [], unknownPackages: [] })
  const old = "```ts\nimport { z } from 'zod'\nexport const Signup = z.object({ email: z.string().email(), password: z.string({ required_error: 'x' }) })\n```"
  const graded = await gradeCode(task, old)
  assert.equal(graded.outdated.length, 2)
  assert.equal(graded.missing.length, 1)
  assert.ok(graded.typeErrors.length >= 1, 'required_error is not a Zod 4 option')
})

const fence = (code, lang = 'ts') => `\`\`\`${lang}\n${code}\n\`\`\``

test('the files of one answer see each other, and the modules of the reader are any', async () => {
  const lib = fence('// src/users/api.ts\nexport type User = { id: string; name: string }\nexport const load = async (): Promise<User[]> => []')
  const view = (row) => fence(`// src/users/List.tsx\nimport { useQuery } from '@tanstack/react-query'\nimport { load } from './api'\nimport { Row } from '@/ui/row'\nexport function List() {\n  const { data } = useQuery({ queryKey: ['users'], queryFn: load })\n  return <>{data?.map((user) => ${row})}</>\n}`, 'tsx')
  const check = async (row) => (await answerErrors(answerFiles(`${lib}\n\n${view(row)}`), 'tanstack-query')).errors
  assert.deepEqual(await check('<Row key={user.id}>{user.name}</Row>'), [])
  assert.match((await check('<Row key={user.id}>{user.nickname}</Row>'))[0], /^src\/users\/List\.tsx:\d+ TS2339 /)
})

test('answers for Next.js get the types that Next.js adds to fetch', async () => {
  const files = answerFiles(fence("export const news = fetch('/news', { next: { revalidate: 300 } })"))
  assert.deepEqual((await answerErrors(files, 'nextjs')).errors, [])
  assert.equal((await answerErrors(files, 'react')).errors.length, 1)
})

test('a file that does not parse is reported and does not hide errors in other files', async () => {
  const { errors } = await answerErrors(answerFiles(`${fence('// a.ts\nconst a = (')}\n${fence("// b.ts\nexport const b: number = 'x'")}`), 'react')
  assert.ok(errors.some((error) => /^a\.ts:\d+ TS1/.test(error)))
  assert.ok(errors.some((error) => /^b\.ts:2 TS2322/.test(error)))
})

test('files take their path from a comment or the line before the fence, and stay in the directory', () => {
  const paths = (answer) => answerFiles(answer).map(({ path }) => path)
  assert.deepEqual(paths(fence("'use client'\n// app/page.tsx: the page\nexport {}\n\n// app/lib.ts\nexport {}", 'tsx')), ['app/page.tsx', 'app/lib.ts'])
  assert.deepEqual(paths(`**\`proxy.ts\`**\n\n${fence('export {}')}\n${fence('// ../../../x.ts\nexport {}')}`), ['proxy.ts', 'block-2.ts'])
  assert.deepEqual(paths(fence('// a.test.ts\n// a.ts and b.ts were not found\n1')), ['a.test.ts'])
  assert.deepEqual(paths(fence('// a.test.ts\n// Assumed:\n//   a.ts: export function a(): void\n1')), ['a.test.ts'])
  assert.deepEqual(paths(`${fence('// a.ts\n1')}\n${fence('// a.ts\n2')}`), ['a.ts', 'again-1/a.ts'])
})

test('patterns match code and paths, not comments, and see through line breaks', () => {
  const text = answerText(answerFiles(fence("// proxy.ts\n// never use middleware.ts\nconst url = 'https://x.test' /* forwardRef */\nz.coerce\n  .number('n')")))
  assert.match(text, /^proxy\.ts\n/)
  assert.doesNotMatch(text, /middleware|forwardRef/)
  assert.match(text, /https:\/\/x\.test/)
  assert.match(text, /z\.coerce\.number\(/)
})

test('every task names the library that its skill is about', () => {
  for (const { id, skill } of TASKS) assert.ok(USES[skill], id)
})

test('no paid call happens without --yes and a budget', () => {
  const run = (...args) =>
    spawnSync(process.execPath, [join(WORKSPACE, 'eval', 'run.mjs'), ...args], { encoding: 'utf8', env: { ...process.env, CLAUDE_BIN: '/nonexistent' } })
  assert.equal(run('selection').status, 2)
  assert.equal(run('codegen', '--yes').status, 2)
  assert.equal(run('selection', '--max-usd', '5').status, 2)
  assert.equal(run('cost').status, 0)
})
