import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, beforeAll, expect, it } from 'vitest'

// A project inside the workspace, so that it resolves the audited vitest.
const cache = join(import.meta.dirname, '../../.cache')
let root = ''
beforeAll(() => {
  mkdirSync(cache, { recursive: true })
  root = mkdtempSync(join(cache, 'records-'))
  writeFileSync(join(root, 'vitest.config.ts'), "export default { cacheDir: './.vite' }")
  writeFileSync(join(root, 'value.ts'), 'export const value = 1')
  writeFileSync(join(root, 'a.test.ts'), "import { expect, it } from 'vitest'; import { value } from './value'; it('a', () => expect(value).toBe(1))")
  writeFileSync(join(root, 'b.test.ts'), "import { it } from 'vitest'; it('b', () => {})")
})
afterAll(() => rmSync(root, { recursive: true, force: true }))

function vitest(...flags: string[]) {
  const { VITEST: _vitest, CI: _ci, ...env } = process.env
  const cli = join(import.meta.dirname, '../../node_modules/vitest/vitest.mjs')
  const { stdout } = spawnSync(process.execPath, [cli, 'run', '--root', root, '--reporter=verbose', ...flags], { encoding: 'utf8', env: { ...env, NO_COLOR: '1' } })
  return [...stdout.matchAll(/✓ (\w)\.test\.ts/g)].map(([, name]) => name).toSorted()
}

it('--since-last-run runs what the edit affects, and --clearCache keeps the file records', { timeout: 120_000 }, () => {
  expect(vitest('--since-last-run')).toEqual(['a', 'b'])
  expect(vitest('--since-last-run')).toEqual([])
  writeFileSync(join(root, 'value.ts'), 'export const value = 1 // edited')
  expect(vitest('--since-last-run')).toEqual(['a'])
  vitest('--clearCache')
  expect(existsSync(join(root, '.vite/vitest'))).toBe(true)
  expect(vitest('--since-last-run')).toEqual([])
})
