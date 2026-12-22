// @vitest-environment node
import { join } from 'node:path'
import tailwind from '@tailwindcss/postcss'
import postcss from 'postcss'
import { expect, test } from 'vitest'

const build = async (css: string) =>
  (await postcss([tailwind({ optimize: true })]).process(css, { from: join(import.meta.dirname, 'virtual.css') })).css

test('build-postcss-simplify: a file without a Tailwind at-rule passes through without prefixes', async () => {
  const rule = '.a { user-select: none }'
  expect(await build(`@import "tailwindcss/theme"; ${rule}`)).toContain('-webkit-user-select')
  expect(await build(rule)).toBe(rule)
})
