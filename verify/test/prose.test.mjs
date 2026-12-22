import assert from 'node:assert/strict'
import test from 'node:test'
import { proseProblems, proseReferences } from '../src/prose.mjs'

const check = (skill, markdown) => proseProblems('', [skill], () => markdown, () => ['references/a.md'])

test('references come from inline code only, with their line', () => {
  const markdown = 'Use `z.email()`.\n\n```ts\nz.nope()\n```\n\nz.plain, `app/page.tsx`, `vi.mock(import("./a"))`'
  assert.deepEqual(proseReferences(markdown), [
    { line: 1, name: 'z', member: 'email' },
    { line: 7, name: 'vi', member: 'mock' },
  ])
  assert.deepEqual(proseReferences('`page.tsx` `page.goto()`', { page: 'Page' }), [{ line: 1, name: 'page', member: 'goto' }])
})

test('an invented API name in prose fails, and a value or a type passes', async () => {
  const cases = [
    ['zod', 'Line one\n`z.nope()` `z.email()` `z.infer<typeof s>`', 'z.nope'],
    ['vitest', 'Line one\n`vi.fake()` `vi.fn()` `expect.poll()`', 'vi.fake'],
    ['react', 'Line one\n`React.useThing()` `React.ReactNode` `React.Activity`', 'React.useThing'],
    ['msw', 'Line one\n`http.fetch()` `http.get()`', 'http.fetch'],
    ['playwright', 'Line one\n`page.waitForSelektor()` `page.goto()` `page.tsx`', 'page.waitForSelektor'],
    ['tanstack-query', 'Line one\n`queryClient.refresh()` `queryClient.query()`', 'queryClient.refresh'],
  ]
  for (const [skill, markdown, invented] of cases) {
    assert.deepEqual(await check(skill, markdown), [`${skill}/references/a.md:2 \`${invented}\` does not exist in the audited version`])
  }
})
