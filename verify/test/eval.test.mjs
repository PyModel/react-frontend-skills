import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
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
  assert.match(answerText(answerFiles(fence('const parts = path.split(/\\//); useEffect(run) // note'))), /split\(\/\\\/\/\); useEffect\(run\) $/)
})

test('JavaScript files are type-checked, and may leave parameters without a type', async () => {
  const check = async (code) => (await answerErrors(answerFiles(fence(`// lib/api.js\nimport { z } from 'zod'\n${code}`, 'js')), 'zod')).errors
  assert.deepEqual(await check('export const parse = (input) => z.string().parse(input)'), [])
  assert.match((await check('export const schema = z.nope()'))[0], /^lib\/api\.js:3 TS2339 /)
})

test('fences with tildes, or with a longer closing fence, end where Markdown ends them', () => {
  assert.deepEqual(answerFiles('~~~ts\nconst a = 1\n~~~~\nprose\n```ts\nconst b = 2\n````\nprose').map(({ code }) => code), ['const a = 1', 'const b = 2'])
})

test('an exhaustive switch needs no never, and a default case hides a missing shape', async () => {
  const task = TASKS.find(({ id }) => id === 'ts-exhaustive')
  const answer = (rest) => fence(`type Shape = { kind: 'circle'; r: number } | { kind: 'square'; size: number }\nexport function area(shape: Shape): number {\n  switch (shape.kind) {\n    case 'circle': return shape.r\n    ${rest}\n  }\n}`)
  assert.deepEqual((await gradeCode(task, answer("case 'square': return shape.size"))).missing, [])
  assert.equal((await gradeCode(task, answer('default: return 0'))).missing.length, 1)
})

test('routes keep their literal types with satisfies or with a constrained const type parameter', async () => {
  const task = TASKS.find(({ id }) => id === 'ts-config-object')
  const missing = async (code) => (await gradeCode(task, fence(code))).missing.length
  assert.equal(await missing("type Path = `/${string}`\nconst define = <const T extends Record<string, Path>>(routes: T): T => routes\nexport const routes = define({ home: '/' })"), 0)
  assert.equal(await missing('const define = <const T extends Record<string, string>>(routes: T): T => routes'), 1)
})

test('a boundary is judged on code, also in a fence without a path', async () => {
  const task = TASKS.find(({ id }) => id === 'arch-boundary')
  const outdated = async (code) => (await gradeCode(task, fence(code))).outdated.length
  assert.equal(await outdated("// src/features/cart/a.ts\n// not from '../auth/hooks/x'\nexport {}"), 0)
  assert.equal(await outdated("import { useUser } from '@/features/auth/hooks/useUser'"), 1)
})

test('a package that does not exist is not clean, and a real one that is not installed is', async () => {
  const task = TASKS.find(({ id }) => id === 'react-derived')
  const unknown = async (name) => (await gradeCode(task, fence(`import '${name}'`))).unknownPackages
  assert.deepEqual(await unknown('react-query'), ['react-query'])
  assert.deepEqual(await unknown('server-only'), [])
})

test('every task names the library that its skill is about', () => {
  for (const { id, skill } of TASKS) assert.ok(USES[skill], id)
})

test('parallel calls stay inside the budget', () => {
  const dir = mkdtempSync(join(tmpdir(), 'rfs-stub-'))
  const stub = join(dir, 'claude')
  writeFileSync(stub, `#!${process.execPath}\nsetTimeout(() => console.log(JSON.stringify({ result: '[]', total_cost_usd: 0.05, num_turns: 1 })), 50)\n`, { mode: 0o755 })
  const run = spawnSync(process.execPath, [join(WORKSPACE, 'eval', 'run.mjs'), 'selection', '--split', 'holdout', '--repeat', '1', '--max-usd', '1', '--yes'], { encoding: 'utf8', env: { ...process.env, CLAUDE_BIN: stub } })
  const summary = JSON.parse(run.stdout)
  rmSync(summary.file)
  rmSync(dir, { recursive: true })
  assert.equal(summary.errors, 0)
  assert.ok(summary.notRun > 0)
  assert.ok(summary.spent > 0.8 && summary.spent <= 1.0001, String(summary.spent))
})

test('no paid call happens without --yes and a budget', () => {
  const run = (...args) =>
    spawnSync(process.execPath, [join(WORKSPACE, 'eval', 'run.mjs'), ...args], { encoding: 'utf8', env: { ...process.env, CLAUDE_BIN: '/nonexistent' } })
  assert.equal(run('selection').status, 2)
  assert.equal(run('codegen', '--yes').status, 2)
  assert.equal(run('selection', '--max-usd', '5').status, 2)
  assert.equal(run('cost').status, 0)
})
