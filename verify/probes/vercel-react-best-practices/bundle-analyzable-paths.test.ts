// @vitest-environment node
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, expect, test } from 'vitest'
import { build } from 'vite'

const root = mkdtempSync(join(import.meta.dirname, '.tmp-paths-'))
mkdirSync(join(root, 'pages'))
for (const page of ['home', 'settings', 'unused']) {
  writeFileSync(join(root, 'pages', page + '.js'), `export const name = '${page}-module'\n`)
}
writeFileSync(join(root, 'variable.js'), `const PAGES = { home: './pages/home.js', settings: './pages/settings.js' }
export const load = (name) => import(PAGES[name])\n`)
writeFileSync(join(root, 'map.js'), `const PAGES = { home: () => import('./pages/home.js'), settings: () => import('./pages/settings.js') }
export const load = (name) => PAGES[name]()\n`)
afterAll(() => rmSync(root, { recursive: true, force: true }))

async function bundle(entry: string) {
  const result = await build({
    root,
    configFile: false,
    logLevel: 'silent',
    build: { write: false, minify: false, lib: { entry: join(root, entry), formats: ['es'], fileName: 'out' } },
  })
  const outputs = Array.isArray(result) ? result : [result]
  return outputs.flatMap((o) => ('output' in o ? o.output : [])).map((o) => ('code' in o ? o.code : '')).join('\n')
}

test('Vite leaves an import with a variable path unresolved, so no page is in the build', async () => {
  const code = await bundle('variable.js')
  expect(code).toContain('import(')
  expect(code).not.toContain('home-module')
})

test('a map of import functions bundles exactly the listed pages', async () => {
  const code = await bundle('map.js')
  expect(code).toContain('home-module')
  expect(code).toContain('settings-module')
  expect(code).not.toContain('unused-module')
})
