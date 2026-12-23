import assert from 'node:assert/strict'
import test from 'node:test'
import { codeBlocks } from '../src/extract.mjs'
import { jsxInTsProblems, snippetProblems } from '../src/snippets.mjs'

const block = (code, { label = 'Correct', skill = 'zod', lang = 'typescript', number = 1 } = {}) => ({
  skill,
  path: 'references/planted.md',
  number,
  line: 10,
  lang,
  label,
  kind: label.startsWith('Incorrect') ? 'incorrect' : label.startsWith('Correct') ? 'correct' : 'other',
  code,
})

const problemsOf = (...args) => snippetProblems([block(...args)])

test('a correct snippet without imports or reader code passes', async () => {
  assert.deepEqual(await problemsOf('const user = z.object({ id: z.uuid() })\nsaveUser(user.parse(input))'), [])
})

test('an API the package does not have fails, with the line in the Markdown file', async () => {
  const problems = await problemsOf("import { z } from 'zod'\n\nz.object({}).notAnApi()")
  assert.equal(problems.length, 1)
  assert.match(problems[0], /^zod\/references\/planted\.md:13 TS2339 /)
})

test('a missing export, a wrong option and an unknown package fail', async () => {
  assert.match((await problemsOf("import { zodd } from 'zod'"))[0], /TS2305|TS2614|TS2724/)
  assert.match((await problemsOf('useQuery({ queryKey: [1], queryFn: load, staleTimee: 1 })', { skill: 'tanstack-query' }))[0], /TS2769|TS2353/)
  assert.match((await problemsOf("import x from 'no-such-package-xyz'"))[0], /TS2307/)
})

test('checks that overlap in one process do not mix their files', async () => {
  const checked = await Promise.all([problemsOf("import { zodd } from 'zod'"), problemsOf('z.string()'), problemsOf('z.object({}).notAnApi()'), problemsOf('z.number()')])
  assert.deepEqual(checked.map((problems) => problems.length), [1, 0, 1, 0])
})

test('an invented member of React fails when the block does not import React', async () => {
  assert.match((await problemsOf('React.useThing()', { skill: 'react' }))[0], /TS2339/)
  assert.deepEqual(await problemsOf('const view: React.ReactNode = null', { skill: 'react' }), [])
})

test('JSX in a block that names a .ts file fails, and generics or a second .tsx file do not', () => {
  const problems = (code) => jsxInTsProblems([block(code)])
  assert.deepEqual(problems('// user.test.ts\nrender(<UserProfile />)'), ['zod/references/planted.md:12 JSX in a file that the comment names .ts'])
  assert.deepEqual(problems('// user.test.tsx\nrender(<UserProfile />)'), [])
  assert.deepEqual(problems('// lib/map.ts\nconst map = new Map<string, Set<User>>()\nconst id = <T>(value: T) => value'), [])
  assert.deepEqual(problems('// lib/a.ts\nexport const a = 1\n\n// app/page.tsx: the page\nexport const Page = () => <p>{a}</p>'), [])
  assert.deepEqual(problems('// lib/a.ts: used as <Provider />\nexport const a = 1'), [])
})

test('unlabelled blocks are checked too', async () => {
  assert.equal((await problemsOf('const n: number = "text"', { label: 'Alternative' })).length, 1)
})

test('one block that cannot parse hides nothing in its neighbours', async () => {
  const problems = await snippetProblems([
    block('const = = broken (', { number: 1 }),
    block('const n: number = "text"', { number: 2 }),
    block('return (<a>one</a> <b>', { number: 3 }),
  ])
  assert.ok(problems.some((problem) => problem.includes('TS2322')), problems.join('\n'))
  assert.ok(problems.some((problem) => /TS1\d{3} /.test(problem)))
})

test('global declarations in one block do not reach another', async () => {
  const problems = await snippetProblems([
    block('declare global { var leaked: number }\nexport {}', { number: 1 }),
    block('const text: string = leaked', { number: 2 }),
  ])
  assert.deepEqual(problems, [], 'the second block sees its own reader code, not the leaked number')
})

test('an Incorrect block fails to compile or names its harm', async () => {
  assert.equal((await problemsOf('const a = 1', { label: 'Incorrect:' })).length, 1)
  assert.deepEqual(await problemsOf('const a = 1', { label: 'Incorrect (allocates on every call):' }), [])
  assert.deepEqual(await problemsOf('const a: string = 1', { label: 'Incorrect:' }), [])
})

test('an expected error that stops being one fails', async () => {
  assert.match((await problemsOf('// @ts-expect-error a string is not a number\nconst n: number = 1'))[0], /TS2578/)
})

test('blocks keep the bold label above them until the next heading', () => {
  const markdown = '**Incorrect (slow):**\n\n```ts\na\n```\n\n**Correct:**\n\n  ```tsx\n  b\n    c\n  ```\n\n### Notes\n\n```ts\nd\n```\n'
  assert.deepEqual(
    codeBlocks(markdown).map(({ kind, lang, line, code }) => [kind, lang, line, code]),
    [
      ['incorrect', 'ts', 3, 'a'],
      ['correct', 'tsx', 9, 'b\n  c'],
      ['other', 'ts', 16, 'd'],
    ]
  )
})
