// @vitest-environment node
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, expect, test } from 'vitest'
import { build } from 'vite'

const root = mkdtempSync(join(import.meta.dirname, '.tmp-barrel-'))
const names = ['button', 'chart', 'dialog']
mkdirSync(join(root, 'components'))
for (const name of names) {
  const effect = name === 'chart' ? "globalThis.registered = 'chart-side-effect'\n" : ''
  writeFileSync(join(root, 'components', name + '.mjs'), `globalThis.loaded?.push('${name}')\n${effect}export const ${name} = () => '${name}-code'\n`.replace(name === 'chart' ? '' : /^globalThis.*\n/, ''))
}
writeFileSync(join(root, 'components', 'index.mjs'), names.map((name) => `export * from './${name}.mjs'\n`).join(''))
writeFileSync(join(root, 'barrel.mjs'), "import { button } from './components/index.mjs'\nconsole.log(button())\n")
writeFileSync(join(root, 'direct.mjs'), "import { button } from './components/button.mjs'\nconsole.log(button())\n")
afterAll(() => rmSync(root, { recursive: true, force: true }))

async function bundle(entry: string) {
  const result = await build({
    root,
    configFile: false,
    logLevel: 'silent',
    build: { write: false, minify: false, lib: { entry: join(root, entry), formats: ['es'], fileName: 'out' } },
  })
  return [result].flat().flatMap((o) => ('output' in o ? o.output : [])).map((o) => ('code' in o ? o.code : '')).join('\n')
}

test('a production bundle drops unused exports behind a barrel, but keeps a module that does work at the top level', async () => {
  const barrel = await bundle('barrel.mjs')
  expect(barrel).toContain('button-code')
  expect(barrel).not.toContain('dialog-code')
  expect(barrel).toContain('chart-side-effect')
  expect(await bundle('direct.mjs')).not.toContain('chart-side-effect')
})

test('without a bundler, a barrel runs every module behind it', () => {
  const registered = (entry: string) =>
    execFileSync(process.execPath, ['--input-type=module', '-e', `await import('${join(root, entry)}'); console.log(String(globalThis.registered))`], { encoding: 'utf8' })
  expect(registered('barrel.mjs')).toContain('chart-side-effect')
  expect(registered('direct.mjs')).not.toContain('chart-side-effect')
})
